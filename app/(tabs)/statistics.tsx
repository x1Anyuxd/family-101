import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Dimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Rect, G, Text as SvgText, Circle, Path } from 'react-native-svg';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useBudget } from '@/lib/budget-context';
import {
  getCategoryById, formatAmount, formatMonthLabel, getCurrentMonth, EXPENSE_CATEGORIES,
} from '@/lib/types';

const { width: SCREEN_W } = Dimensions.get('window');
const CHART_W = SCREEN_W - 40;
const BAR_H = 160;

function prevMonth(m: string): string {
  const [y, mo] = m.split('-').map(Number);
  if (mo === 1) return `${y - 1}-12`;
  return `${y}-${String(mo - 1).padStart(2, '0')}`;
}
function nextMonth(m: string): string {
  const [y, mo] = m.split('-').map(Number);
  if (mo === 12) return `${y + 1}-01`;
  return `${y}-${String(mo + 1).padStart(2, '0')}`;
}

function getWeeklyData(transactions: any[], month: string) {
  const weeks = [0, 0, 0, 0, 0];
  const weeksIncome = [0, 0, 0, 0, 0];
  for (const t of transactions) {
    const day = parseInt(t.date.split('-')[2]);
    const weekIdx = Math.min(Math.floor((day - 1) / 7), 4);
    if (t.type === 'expense') weeks[weekIdx] += t.amount;
    else weeksIncome[weekIdx] += t.amount;
  }
  return { expense: weeks, income: weeksIncome };
}

// Simple pie chart using SVG paths
function PieChart({ data, colors: chartColors }: { data: { value: number; color: string; label: string }[]; colors: any }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;
  const R = 70;
  const cx = 90;
  const cy = 90;
  let startAngle = -Math.PI / 2;
  const paths: { d: string; color: string }[] = [];

  for (const item of data) {
    const angle = (item.value / total) * 2 * Math.PI;
    const endAngle = startAngle + angle;
    const x1 = cx + R * Math.cos(startAngle);
    const y1 = cy + R * Math.sin(startAngle);
    const x2 = cx + R * Math.cos(endAngle);
    const y2 = cy + R * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;
    paths.push({
      d: `M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      color: item.color,
    });
    startAngle = endAngle;
  }

  return (
    <Svg width={180} height={180}>
      {paths.map((p, i) => (
        <Path key={i} d={p.d} fill={p.color} />
      ))}
      <Circle cx={cx} cy={cy} r={40} fill={chartColors.surface} />
    </Svg>
  );
}

export default function StatisticsScreen() {
  const colors = useColors();
  const { getMonthTransactions, getMonthSummary } = useBudget();
  const [month, setMonth] = useState(getCurrentMonth());

  const transactions = getMonthTransactions(month);
  const summary = getMonthSummary(month);
  const weekly = useMemo(() => getWeeklyData(transactions, month), [transactions, month]);

  // Category breakdown
  const catBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions.filter((t) => t.type === 'expense')) {
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount);
    }
    return Array.from(map.entries())
      .map(([id, amount]) => {
        const cat = getCategoryById(id);
        return { id, amount, name: cat?.name ?? '其他', color: cat?.color ?? '#999', icon: cat?.icon ?? 'more-horiz' };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const maxBar = Math.max(...weekly.expense, ...weekly.income, 1);
  const weekLabels = ['第1週', '第2週', '第3週', '第4週', '第5週'];

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>統計</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Month Selector */}
        <View style={[styles.monthRow, { borderBottomColor: colors.border }]}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMonth(prevMonth); }} style={({ pressed }) => [styles.monthBtn, pressed && { opacity: 0.6 }]}>
            <IconSymbol name="chevron.left" size={20} color={colors.primary} />
          </Pressable>
          <Text style={[styles.monthText, { color: colors.foreground }]}>{formatMonthLabel(month)}</Text>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMonth(nextMonth); }} style={({ pressed }) => [styles.monthBtn, pressed && { opacity: 0.6 }]}>
            <IconSymbol name="chevron.right" size={20} color={colors.primary} />
          </Pressable>
        </View>

        {/* Summary Row */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>總收入</Text>
            <Text style={[styles.summaryValue, { color: colors.success }]}>¥{formatAmount(summary.income)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>總支出</Text>
            <Text style={[styles.summaryValue, { color: colors.error }]}>¥{formatAmount(summary.expense)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.muted }]}>結餘</Text>
            <Text style={[styles.summaryValue, { color: summary.balance >= 0 ? colors.success : colors.error }]}>
              ¥{formatAmount(summary.balance)}
            </Text>
          </View>
        </View>

        {/* Weekly Bar Chart */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>每週收支</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: BAR_H + 30, marginTop: 12 }}>
            {weekLabels.map((label, i) => {
              const expH = (weekly.expense[i] / maxBar) * BAR_H;
              const incH = (weekly.income[i] / maxBar) * BAR_H;
              return (
                <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: BAR_H }}>
                    {/* Expense bar */}
                    <View style={{ width: 12, height: Math.max(expH, 2), backgroundColor: colors.error, borderRadius: 4 }} />
                    {/* Income bar */}
                    <View style={{ width: 12, height: Math.max(incH, 2), backgroundColor: colors.success, borderRadius: 4 }} />
                  </View>
                  <Text style={{ fontSize: 10, color: colors.muted, marginTop: 4 }}>{label.replace('第', '').replace('週', 'W')}</Text>
                </View>
              );
            })}
          </View>
          {/* Legend */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: colors.error }} />
              <Text style={{ fontSize: 12, color: colors.muted }}>支出</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: colors.success }} />
              <Text style={{ fontSize: 12, color: colors.muted }}>收入</Text>
            </View>
          </View>
        </View>

        {/* Category Breakdown */}
        {catBreakdown.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>支出分類</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
              <PieChart data={catBreakdown.map(d => ({ value: d.amount, color: d.color, label: d.name }))} colors={colors} />
              <View style={{ flex: 1, gap: 8, paddingLeft: 12 }}>
                {catBreakdown.slice(0, 5).map((item) => (
                  <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: item.color }} />
                    <Text style={{ fontSize: 12, color: colors.muted, flex: 1 }} numberOfLines={1}>{item.name}</Text>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: colors.foreground }}>
                      {summary.expense > 0 ? Math.round((item.amount / summary.expense) * 100) : 0}%
                    </Text>
                  </View>
                ))}
              </View>
            </View>
            {/* Category List */}
            <View style={{ marginTop: 16, gap: 10 }}>
              {catBreakdown.map((item) => (
                <View key={item.id}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <IconSymbol name={item.icon as any} size={16} color={item.color} />
                      <Text style={{ fontSize: 14, color: colors.foreground }}>{item.name}</Text>
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.error }}>¥{formatAmount(item.amount)}</Text>
                  </View>
                  <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3 }}>
                    <View style={{
                      height: 6,
                      width: `${summary.expense > 0 ? (item.amount / summary.expense) * 100 : 0}%`,
                      backgroundColor: item.color,
                      borderRadius: 3,
                    }} />
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {transactions.length === 0 && (
          <View style={styles.emptyBox}>
            <IconSymbol name="chart.bar.fill" size={48} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>本月暫無數據</Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 22, fontWeight: '700' },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  monthBtn: { padding: 8 },
  monthText: { fontSize: 16, fontWeight: '600', marginHorizontal: 20 },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
  summaryLabel: { fontSize: 11, marginBottom: 4 },
  summaryValue: { fontSize: 15, fontWeight: '700' },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 17, fontWeight: '500', marginTop: 8 },
});
