export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  type: TransactionType;
  color: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string; // ISO date string YYYY-MM-DD
  note: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM
}

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food',       name: '餐飲',   icon: 'restaurant',      type: 'expense', color: '#FF6B6B' },
  { id: 'transport',  name: '交通',   icon: 'directions-car',  type: 'expense', color: '#4ECDC4' },
  { id: 'shopping',   name: '購物',   icon: 'shopping-bag',    type: 'expense', color: '#45B7D1' },
  { id: 'housing',    name: '住房',   icon: 'home',            type: 'expense', color: '#96CEB4' },
  { id: 'entertain',  name: '娛樂',   icon: 'movie',           type: 'expense', color: '#FFEAA7' },
  { id: 'medical',    name: '醫療',   icon: 'local-hospital',  type: 'expense', color: '#DDA0DD' },
  { id: 'education',  name: '教育',   icon: 'school',          type: 'expense', color: '#98D8C8' },
  { id: 'utilities',  name: '水電',   icon: 'bolt',            type: 'expense', color: '#F7DC6F' },
  { id: 'clothing',   name: '服飾',   icon: 'checkroom',       type: 'expense', color: '#F1948A' },
  { id: 'other_exp',  name: '其他',   icon: 'more-horiz',      type: 'expense', color: '#AED6F1' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary',     name: '薪資',   icon: 'work',            type: 'income',  color: '#4CAF82' },
  { id: 'investment', name: '投資',   icon: 'trending-up',     type: 'income',  color: '#5DC994' },
  { id: 'bonus',      name: '獎金',   icon: 'card-giftcard',   type: 'income',  color: '#81C784' },
  { id: 'other_inc',  name: '其他',   icon: 'attach-money',    type: 'income',  color: '#A5D6A7' },
];

export const ALL_CATEGORIES: Category[] = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryById(id: string): Category | undefined {
  return ALL_CATEGORIES.find((c) => c.id === id);
}

export function formatAmount(amount: number): string {
  return amount.toLocaleString('zh-TW', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function formatMonthLabel(month: string): string {
  const [y, m] = month.split('-');
  return `${y}年${parseInt(m)}月`;
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthFromDate(dateStr: string): string {
  return dateStr.substring(0, 7);
}
