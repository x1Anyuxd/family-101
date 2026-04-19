import React, { useCallback } from 'react';
import {
  View, Text, Pressable, StyleSheet, ScrollView, Image, Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useBudget } from '@/lib/budget-context';
import { getCategoryById, formatAmount } from '@/lib/types';

interface ReceiptResult {
  imageUri: string;
  amount: number | null;
  categoryId: string | null;
  categoryName: string | null;
  merchant: string | null;
  description: string;
  confidence: number;
}

export default function ReceiptResultScreen() {
  const colors = useColors();
  const router = useRouter();
  const { addTransaction } = useBudget();
  const params = useLocalSearchParams<any>();

  // 解析傳遞的結果
  const result: ReceiptResult = params.result ? JSON.parse(params.result) : null;

  if (!result) {
    return (
      <ScreenContainer containerClassName="bg-background">
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: colors.error }]}>無法載入識別結果</Text>
          <Pressable onPress={() => router.back()} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.6 }]}>
            <Text style={styles.btnText}>返回</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const category = result.categoryId ? getCategoryById(result.categoryId) : null;

  const handleConfirm = useCallback(() => {
    if (!result.amount || result.amount <= 0) {
      Alert.alert('金額無效', '請確認識別的金額是否正確');
      return;
    }

    addTransaction({
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      type: 'expense',
      amount: result.amount,
      categoryId: result.categoryId || 'other_exp',
      date: new Date().toISOString().split('T')[0],
      note: `${result.merchant || ''} ${result.description || ''}`.trim(),
      createdAt: new Date().toISOString(),
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('成功', '記帳已新增', [
      { text: '確定', onPress: () => router.back() },
    ]);
  }, [result, addTransaction, router]);

  const handleEdit = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}>
          <IconSymbol name="arrow.left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>識別結果</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Receipt Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: result.imageUri }} style={styles.image} />
          <View style={[styles.confidenceBadge, { backgroundColor: result.confidence > 0.8 ? colors.success : result.confidence > 0.6 ? colors.warning : colors.error }]}>
            <Text style={styles.confidenceText}>
              {Math.round(result.confidence * 100)}% 置信度
            </Text>
          </View>
        </View>

        {/* Recognition Results */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>識別結果</Text>

          {/* Amount */}
          <View style={styles.resultRow}>
            <Text style={[styles.label, { color: colors.muted }]}>金額</Text>
            <Text style={[styles.value, { color: colors.error, fontSize: 24, fontWeight: '700' }]}>
              ¥{result.amount ? formatAmount(result.amount) : '未識別'}
            </Text>
          </View>

          {/* Category */}
          <View style={[styles.resultRow, { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 }]}>
            <Text style={[styles.label, { color: colors.muted }]}>分類</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {category && (
                <View style={[styles.catIcon, { backgroundColor: category.color + '22' }]}>
                  <IconSymbol name={category.icon as any} size={18} color={category.color} />
                </View>
              )}
              <Text style={[styles.value, { color: colors.foreground }]}>
                {result.categoryName || '未識別'}
              </Text>
            </View>
          </View>

          {/* Merchant */}
          {result.merchant && (
            <View style={[styles.resultRow, { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 }]}>
              <Text style={[styles.label, { color: colors.muted }]}>商家</Text>
              <Text style={[styles.value, { color: colors.foreground }]} numberOfLines={2}>
                {result.merchant}
              </Text>
            </View>
          )}

          {/* Description */}
          {result.description && (
            <View style={[styles.resultRow, { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 }]}>
              <Text style={[styles.label, { color: colors.muted }]}>描述</Text>
              <Text style={[styles.value, { color: colors.foreground }]} numberOfLines={3}>
                {result.description}
              </Text>
            </View>
          )}
        </View>

        {/* Info Box */}
        <View style={[styles.infoBox, { backgroundColor: colors.warning + '15', borderColor: colors.warning }]}>
          <IconSymbol name="note.text" size={16} color={colors.warning} />
          <Text style={[styles.infoText, { color: colors.warning }]}>
            請檢查識別結果是否正確，確認後點擊「新增記帳」
          </Text>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <Pressable
          onPress={handleEdit}
          style={({ pressed }) => [styles.secondaryBtn, { borderColor: colors.primary, opacity: pressed ? 0.6 : 1 }]}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>編輯</Text>
        </Pressable>
        <Pressable
          onPress={handleConfirm}
          style={({ pressed }) => [styles.primaryBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}
        >
          <Text style={styles.primaryBtnText}>新增記帳</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '600', flex: 1, textAlign: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 16, marginBottom: 16 },
  btn: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#ddd', borderRadius: 8 },
  btnText: { fontSize: 14, fontWeight: '600' },
  imageContainer: { position: 'relative', margin: 16, borderRadius: 12, overflow: 'hidden' },
  image: { width: '100%', height: 300, backgroundColor: '#f0f0f0' },
  confidenceBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  confidenceText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16 },
  resultRow: { marginBottom: 12 },
  label: { fontSize: 12, marginBottom: 4 },
  value: { fontSize: 15, fontWeight: '500' },
  catIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBox: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: { fontSize: 13, flex: 1 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '600' },
  primaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
