import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // 賬單識別 API
  receipt: router({
    analyze: publicProcedure
      .input(
        z.object({
          imageBase64: z.string(),
          mimeType: z.string().default("image/jpeg"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const dataUrl = `data:${input.mimeType};base64,${input.imageBase64}`;
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content:
                  "You are an expert at analyzing receipt and invoice images. Extract: 1. Total amount (number only), 2. Category (choose from: 餐飲, 交通, 購物, 住房, 娛樂, 醫療, 教育, 水電, 服飾, 其他), 3. Merchant name, 4. Description, 5. Confidence (0-1). Respond in JSON.",
              },
              {
                role: "user",
                content: [
                  { type: "text", text: "Please analyze this receipt image." },
                  {
                    type: "image_url",
                    image_url: { url: dataUrl, detail: "high" },
                  },
                ] as any,
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "receipt_analysis",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    amount: { type: ["number", "null"] },
                    category: { type: ["string", "null"] },
                    merchant: { type: ["string", "null"] },
                    description: { type: "string" },
                    confidence: { type: "number" },
                    raw_text: { type: "string" },
                  },
                  required: [
                    "amount",
                    "category",
                    "merchant",
                    "description",
                    "confidence",
                    "raw_text",
                  ],
                  additionalProperties: false,
                },
              },
            },
          });

          const content = response.choices[0].message.content;
          if (typeof content !== "string") throw new Error("Invalid response");
          const result = JSON.parse(content);
          if (result.amount && result.amount < 0)
            result.amount = Math.abs(result.amount);

          const categoryMap: Record<string, string> = {
            餐飲: "food",
            交通: "transport",
            購物: "shopping",
            住房: "housing",
            娛樂: "entertain",
            醫療: "medical",
            教育: "education",
            水電: "utilities",
            服飾: "clothing",
            其他: "other_exp",
          };

          return {
            success: true,
            data: {
              amount: result.amount,
              categoryName: result.category,
              categoryId: result.category ? categoryMap[result.category] : null,
              merchant: result.merchant,
              description: result.description,
              confidence: result.confidence,
            },
          };
        } catch (error) {
          console.error("Receipt analysis error:", error);
          return {
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
