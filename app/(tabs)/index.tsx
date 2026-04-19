import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useBudget } from '@/lib/budget-context';
import {
  Transaction, getCategoryById, formatAmount, formatDate,
  formatMonthLabel, getCurrentMonth,
} from '@/lib/types';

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

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { getMonthTransactions, getMonthSummary } = useBudget();
  const [month, setMonth] = useState(getCurrentMonth());

  const summary = getMonthSummary(month);
  const transactions = getMonthTransactions(month).slice(0, 10);

  const handlePrev = useCallback(() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMonth(prevMonth); }, []);
  const handleNext = useCallback(() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setMonth(nextMonth); }, []);
  const handleAdd = useCallback(() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push('/(tabs)/add-transaction' as any); }, [router]);

  const renderItem = useCallback(({ item }: { item: Transaction }) => {
    const cat = getCategoryById(item.categoryId);
    const isIncome = item.type === 'income';
    return (
      <View style={[styles.txRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={[styles.catIcon, { backgroundColor: cat?.color + '22' }]}>
          <IconSymbol name={cat?.icon as any} size={20} color={cat?.color ?? colors.muted} />
        </View>
        <View style={styles.txInfo}>
          <Text style={[styles.txCat, { color: colors.foreground }]}>{cat?.name ?? '其他'}</Text>
          {item.note ? <Text style={[styles.txNote, { color: colors.muted }]} numberOfLines={1}>{item.note}</Text> : null}
        </View>
        <View style={styles.txRight}>
          <Text style={[styles.txAmount, { color: isIncome ? colors.success : colors.error }]}>
            {isIncome ? '+' : '-'}¥{formatAmount(item.amount)}
          </Text>
          <Text style={[styles.txDate, { color: colors.muted }]}>{formatDate(item.date)}</Text>
        </View>
      </View>
    );
  }, [colors]);

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <Text style={styles.headerTitle}>家庭記帳</Text>
          {/* Month Selector */}
          <View style={styles.monthRow}>
            <Pressable onPress={handlePrev} style={({ pressed }) => [styles.monthBtn, pressed && { opacity: 0.6 }]}>
              <IconSymbol name="chevron.left" size={20} color="#fff" />
            </Pressable>
            <Text style={styles.monthText}>{formatMonthLabel(month)}</Text>
            <Pressable onPress={handleNext} style={({ pressed }) => [styles.monthBtn, pressed && { opacity: 0.6 }]}>
              <IconSymbol name="chevron.right" size={20} color="#fff" />
            </Pressable>
          </View>
          {/* Summary Cards */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>收入</Text>
              <Text style={styles.summaryValue}>¥{formatAmount(summary.income)}</Text>
            </View>
            <View style={[styles.summaryCard, styles.summaryCardCenter]}>
              <Text style={styles.summaryLabel}>支出</Text>
              <Text style={styles.summaryValue}>¥{formatAmount(summary.expense)}</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>結餘</Text>
              <Text style={[styles.summaryValue, { color: summary.balance >= 0 ? '#fff' : '#FFD0CC' }]}>
                ¥{formatAmount(summary.balance)}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>最近記錄</Text>
            <Pressable onPress={() => router.push('/(tabs)/records' as any)} style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>查看全部</Text>
            </Pressable>
          </View>
          {transactions.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: colors.surface }]}>
              <IconSymbol name="note.text" size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>本月暫無記錄</Text>
              <Text style={[styles.emptyHint, { color: colors.muted }]}>點擊下方按鈕新增第一筆記帳</Text>
            </View>
          ) : (
            <View style={[styles.txList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {transactions.map((item) => (
                <View key={item.id}>{renderItem({ item })}</View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={handleAdd}
        style={({ pressed }) => [styles.fab, { backgroundColor: colors.primary, transform: [{ scale: pressed ? 0.95 : 1 }] }]}
      >
        <IconSymbol name="plus.circle.fill" size={28} color="#fff" />
        <Text style={styles.fabText}>記帳</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 16,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  monthBtn: { padding: 8 },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginHorizontal: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
  },
  summaryCardCenter: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  summaryLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '500',
  },
  txList: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: { flex: 1 },
  txCat: { fontSize: 15, fontWeight: '500' },
  txNote: { fontSize: 12, marginTop: 2 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: 15, fontWeight: '600' },
  txDate: { fontSize: 12, marginTop: 2 },
  emptyBox: {
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 16, fontWeight: '500', marginTop: 8 },
  emptyHint: { fontSize: 13 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
