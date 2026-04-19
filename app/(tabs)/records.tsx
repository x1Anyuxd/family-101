import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useBudget } from '@/lib/budget-context';
import {
  Transaction, getCategoryById, formatAmount, formatMonthLabel, getCurrentMonth,
} from '@/lib/types';
import { exportTransactionsToExcel } from '@/lib/excel-export';
import i18n from '@/lib/i18n';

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

interface GroupedDay {
  date: string;
  transactions: Transaction[];
  dayIncome: number;
  dayExpense: number;
}

export default function RecordsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { getMonthTransactions, deleteTransaction } = useBudget();
  const [month, setMonth] = useState(getCurrentMonth());

  const transactions = getMonthTransactions(month);

  const grouped = useMemo<GroupedDay[]>(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of transactions) {
      const arr = map.get(t.date) ?? [];
      arr.push(t);
      map.set(t.date, arr);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, txs]) => ({
        date,
        transactions: txs,
        dayIncome: txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        dayExpense: txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      }));
  }, [transactions]);

  const handleExport = useCallback(async () => {
    if (transactions.length === 0) {
      Alert.alert('提示', '本月暂无记录，无法导出');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const success = await exportTransactionsToExcel(transactions, formatMonthLabel(month));
    if (success) {
      Alert.alert('成功', '已导出 Excel 文件');
    } else {
      Alert.alert('失败', '导出失败，请重试');
    }
  }, [transactions, month]);

  const handleDelete = useCallback((id: string) => {
    Alert.alert('删除记录', '确定要删除这笔记录吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          deleteTransaction(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  }, [deleteTransaction]);

  const renderGroup = useCallback(({ item }: { item: GroupedDay }) => {
    const [, , dd] = item.date.split('-');
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const dayName = weekDays[new Date(item.date).getDay()];
    return (
      <View style={{ marginBottom: 12 }}>
        {/* Day Header */}
        <View style={[styles.dayHeader, { borderBottomColor: colors.border }]}>
          <View style={styles.dayLeft}>
            <Text style={[styles.dayNum, { color: colors.foreground }]}>{parseInt(dd)}</Text>
            <Text style={[styles.dayWeek, { color: colors.muted }]}>周{dayName}</Text>
          </View>
          <View style={styles.dayRight}>
            {item.dayIncome > 0 && (
              <Text style={[styles.dayAmount, { color: colors.success }]}>+¥{formatAmount(item.dayIncome)}</Text>
            )}
            {item.dayExpense > 0 && (
              <Text style={[styles.dayAmount, { color: colors.error }]}>-¥{formatAmount(item.dayExpense)}</Text>
            )}
          </View>
        </View>
        {/* Transactions */}
        <View style={[styles.txGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {item.transactions.map((tx, idx) => {
            const cat = getCategoryById(tx.categoryId);
            const isIncome = tx.type === 'income';
            return (
              <Pressable
                key={tx.id}
                onLongPress={() => handleDelete(tx.id)}
                style={[
                  styles.txRow,
                  { borderBottomColor: colors.border },
                  idx === item.transactions.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <View style={[styles.catIcon, { backgroundColor: cat?.color + '22' }]}>
                  <IconSymbol name={cat?.icon as any} size={20} color={cat?.color ?? colors.muted} />
                </View>
                <View style={styles.txInfo}>
                  <Text style={[styles.txCat, { color: colors.foreground }]}>{cat?.name ?? '其他'}</Text>
                  {tx.note ? <Text style={[styles.txNote, { color: colors.muted }]} numberOfLines={1}>{tx.note}</Text> : null}
                </View>
                <Text style={[styles.txAmount, { color: isIncome ? colors.success : colors.error }]}>
                  {isIncome ? '+' : '-'}¥{formatAmount(tx.amount)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }, [colors, handleDelete]);

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>记录</Text>
      </View>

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

      {grouped.length === 0 ? (
        <View style={styles.emptyBox}>
          <IconSymbol name="note.text" size={48} color={colors.muted} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>本月暂无记录</Text>
          <Text style={[styles.emptyHint, { color: colors.muted }]}>长按记录可删除</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={grouped}
            keyExtractor={(item) => item.date}
            renderItem={renderGroup}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
          <Pressable
            onPress={handleExport}
            style={({ pressed }) => [styles.fab, { backgroundColor: colors.success, opacity: pressed ? 0.8 : 1 }]}
          >
            <IconSymbol name="arrow.down.doc" size={24} color="#fff" />
          </Pressable>
        </>
      )}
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
  list: { padding: 16, paddingBottom: 100 },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dayLeft: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  dayNum: { fontSize: 20, fontWeight: '700' },
  dayWeek: { fontSize: 13 },
  dayRight: { flexDirection: 'row', gap: 12 },
  dayAmount: { fontSize: 13, fontWeight: '500' },
  txGroup: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  catIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txInfo: { flex: 1 },
  txCat: { fontSize: 15, fontWeight: '500' },
  txNote: { fontSize: 12, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '600' },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyText: { fontSize: 17, fontWeight: '500', marginTop: 8 },
  emptyHint: { fontSize: 13 },
});
