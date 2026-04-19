import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, FlatList, Pressable, StyleSheet, Modal, TextInput, Alert, ScrollView,
} from 'react-native';
import * as Haptics from 'expo-haptics';

import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useBudget } from '@/lib/budget-context';
import {
  Budget, EXPENSE_CATEGORIES, Category, getCategoryById,
  formatAmount, formatMonthLabel, getCurrentMonth,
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

export default function BudgetScreen() {
  const colors = useColors();
  const { getMonthBudgets, getMonthTransactions, setBudget, deleteBudget } = useBudget();
  const [month, setMonth] = useState(getCurrentMonth());
  const [showModal, setShowModal] = useState(false);
  const [editBudget, setEditBudget] = useState<Budget | null>(null);
  const [selectedCat, setSelectedCat] = useState(EXPENSE_CATEGORIES[0].id);
  const [budgetAmount, setBudgetAmount] = useState('');

  const budgets = getMonthBudgets(month);
  const transactions = getMonthTransactions(month);

  const spentMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions.filter((t) => t.type === 'expense')) {
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount);
    }
    return map;
  }, [transactions]);

  const openAdd = useCallback(() => {
    setEditBudget(null);
    setSelectedCat(EXPENSE_CATEGORIES[0].id);
    setBudgetAmount('');
    setShowModal(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const openEdit = useCallback((b: Budget) => {
    setEditBudget(b);
    setSelectedCat(b.categoryId);
    setBudgetAmount(String(b.amount));
    setShowModal(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleSave = useCallback(() => {
    const num = parseFloat(budgetAmount);
    if (!budgetAmount || isNaN(num) || num <= 0) {
      Alert.alert('請輸入有效金額');
      return;
    }
    const id = editBudget?.id ?? `budget_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setBudget({ id, categoryId: selectedCat, amount: num, month });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
  }, [budgetAmount, selectedCat, month, editBudget, setBudget]);

  const handleDelete = useCallback((id: string) => {
    Alert.alert('刪除預算', '確定要刪除這個預算嗎？', [
      { text: '取消', style: 'cancel' },
      { text: '刪除', style: 'destructive', onPress: () => { deleteBudget(id); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } },
    ]);
  }, [deleteBudget]);

  const renderBudget = useCallback(({ item }: { item: Budget }) => {
    const cat = getCategoryById(item.categoryId);
    const spent = spentMap.get(item.categoryId) ?? 0;
    const pct = Math.min(spent / item.amount, 1);
    const isOver = spent > item.amount;
    const barColor = isOver ? colors.error : pct > 0.8 ? colors.warning : colors.success;

    return (
      <View style={[styles.budgetCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.budgetHeader}>
          <View style={[styles.catIcon, { backgroundColor: cat?.color + '22' }]}>
            <IconSymbol name={cat?.icon as any} size={20} color={cat?.color ?? colors.muted} />
          </View>
          <View style={styles.budgetInfo}>
            <Text style={[styles.catName, { color: colors.foreground }]}>{cat?.name ?? '其他'}</Text>
            <Text style={[styles.budgetSub, { color: colors.muted }]}>
              已用 ¥{formatAmount(spent)} / ¥{formatAmount(item.amount)}
            </Text>
          </View>
          <View style={styles.budgetActions}>
            <Pressable onPress={() => openEdit(item)} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.6 }]}>
              <IconSymbol name="pencil" size={18} color={colors.muted} />
            </Pressable>
            <Pressable onPress={() => handleDelete(item.id)} style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.6 }]}>
              <IconSymbol name="trash" size={18} color={colors.error} />
            </Pressable>
          </View>
        </View>
        {/* Progress Bar */}
        <View style={[styles.progressBg, { backgroundColor: colors.border }]}>
          <View style={[styles.progressFill, { width: `${pct * 100}%`, backgroundColor: barColor }]} />
        </View>
        <View style={styles.budgetFooter}>
          <Text style={[styles.pctText, { color: isOver ? colors.error : colors.muted }]}>
            {isOver ? '已超支！' : `剩餘 ¥${formatAmount(item.amount - spent)}`}
          </Text>
          <Text style={[styles.pctNum, { color: barColor }]}>{Math.round(pct * 100)}%</Text>
        </View>
      </View>
    );
  }, [colors, spentMap, openEdit, handleDelete]);

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>預算</Text>
        <Pressable onPress={openAdd} style={({ pressed }) => [styles.addBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
          <IconSymbol name="plus.circle.fill" size={18} color="#fff" />
          <Text style={styles.addBtnText}>新增</Text>
        </Pressable>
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

      {budgets.length === 0 ? (
        <View style={styles.emptyBox}>
          <IconSymbol name="target" size={48} color={colors.muted} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>尚未設定預算</Text>
          <Text style={[styles.emptyHint, { color: colors.muted }]}>點擊右上角「新增」設定各分類預算</Text>
        </View>
      ) : (
        <FlatList
          data={budgets}
          keyExtractor={(item) => item.id}
          renderItem={renderBudget}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add/Edit Budget Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowModal(false)}>
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Pressable onPress={() => setShowModal(false)} style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <Text style={[styles.modalCancel, { color: colors.muted }]}>取消</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editBudget ? '編輯預算' : '新增預算'}</Text>
            <Pressable onPress={handleSave} style={({ pressed }) => pressed && { opacity: 0.6 }}>
              <Text style={[styles.modalSave, { color: colors.primary }]}>儲存</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {/* Category */}
            <Text style={[styles.fieldLabel, { color: colors.muted }]}>分類</Text>
            <View style={styles.catGrid}>
              {EXPENSE_CATEGORIES.map((cat: Category) => (
                <Pressable
                  key={cat.id}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedCat(cat.id); }}
                  style={[
                    styles.catItem,
                    { backgroundColor: colors.surface, borderColor: selectedCat === cat.id ? cat.color : colors.border },
                    selectedCat === cat.id && { borderWidth: 2 },
                  ]}
                >
                  <View style={[styles.catIconWrap, { backgroundColor: cat.color + '22' }]}>
                    <IconSymbol name={cat.icon as any} size={20} color={cat.color} />
                  </View>
                  <Text style={[styles.catItemName, { color: selectedCat === cat.id ? cat.color : colors.foreground }]}>{cat.name}</Text>
                </Pressable>
              ))}
            </View>

            {/* Amount */}
            <Text style={[styles.fieldLabel, { color: colors.muted, marginTop: 20 }]}>預算金額</Text>
            <View style={[styles.amountBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.currencySymbol, { color: colors.muted }]}>¥</Text>
              <TextInput
                style={[styles.amountInput, { color: colors.foreground }]}
                value={budgetAmount}
                onChangeText={setBudgetAmount}
                placeholder="0.00"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 22, fontWeight: '700' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  addBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  monthBtn: { padding: 8 },
  monthText: { fontSize: 16, fontWeight: '600', marginHorizontal: 20 },
  list: { padding: 16, gap: 12 },
  budgetCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  budgetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  catIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  budgetInfo: { flex: 1 },
  catName: { fontSize: 15, fontWeight: '600' },
  budgetSub: { fontSize: 12, marginTop: 2 },
  budgetActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 4 },
  progressBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  budgetFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  pctText: { fontSize: 12 },
  pctNum: { fontSize: 12, fontWeight: '600' },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyText: { fontSize: 17, fontWeight: '500', marginTop: 8 },
  emptyHint: { fontSize: 13, textAlign: 'center', paddingHorizontal: 40 },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalCancel: { fontSize: 16 },
  modalTitle: { fontSize: 17, fontWeight: '600' },
  modalSave: { fontSize: 16, fontWeight: '600' },
  fieldLabel: { fontSize: 13, fontWeight: '500', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catItem: {
    width: '18%',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  catIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catItemName: { fontSize: 11, fontWeight: '500', textAlign: 'center' },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  currencySymbol: { fontSize: 28, fontWeight: '300', marginRight: 4 },
  amountInput: { flex: 1, fontSize: 36, fontWeight: '300' },
});
