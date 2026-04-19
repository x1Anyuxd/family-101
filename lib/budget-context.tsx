import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, Budget, getCurrentMonth } from './types';

const STORAGE_KEY_TRANSACTIONS = '@budget_transactions';
const STORAGE_KEY_BUDGETS = '@budget_budgets';

interface BudgetState {
  transactions: Transaction[];
  budgets: Budget[];
  isLoaded: boolean;
}

type BudgetAction =
  | { type: 'LOAD'; transactions: Transaction[]; budgets: Budget[] }
  | { type: 'ADD_TRANSACTION'; transaction: Transaction }
  | { type: 'DELETE_TRANSACTION'; id: string }
  | { type: 'SET_BUDGET'; budget: Budget }
  | { type: 'DELETE_BUDGET'; id: string };

function reducer(state: BudgetState, action: BudgetAction): BudgetState {
  switch (action.type) {
    case 'LOAD':
      return { ...state, transactions: action.transactions, budgets: action.budgets, isLoaded: true };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.transaction, ...state.transactions] };
    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };
    case 'SET_BUDGET': {
      const exists = state.budgets.findIndex((b) => b.id === action.budget.id);
      if (exists >= 0) {
        const updated = [...state.budgets];
        updated[exists] = action.budget;
        return { ...state, budgets: updated };
      }
      return { ...state, budgets: [...state.budgets, action.budget] };
    }
    case 'DELETE_BUDGET':
      return { ...state, budgets: state.budgets.filter((b) => b.id !== action.id) };
    default:
      return state;
  }
}

interface BudgetContextValue {
  state: BudgetState;
  addTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  setBudget: (b: Budget) => void;
  deleteBudget: (id: string) => void;
  getMonthTransactions: (month: string) => Transaction[];
  getMonthSummary: (month: string) => { income: number; expense: number; balance: number };
  getMonthBudgets: (month: string) => Budget[];
}

const BudgetContext = createContext<BudgetContextValue | null>(null);

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    transactions: [],
    budgets: [],
    isLoaded: false,
  });

  useEffect(() => {
    (async () => {
      try {
        const [txRaw, bgRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_TRANSACTIONS),
          AsyncStorage.getItem(STORAGE_KEY_BUDGETS),
        ]);
        dispatch({
          type: 'LOAD',
          transactions: txRaw ? JSON.parse(txRaw) : [],
          budgets: bgRaw ? JSON.parse(bgRaw) : [],
        });
      } catch {
        dispatch({ type: 'LOAD', transactions: [], budgets: [] });
      }
    })();
  }, []);

  useEffect(() => {
    if (!state.isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(state.transactions));
  }, [state.transactions, state.isLoaded]);

  useEffect(() => {
    if (!state.isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEY_BUDGETS, JSON.stringify(state.budgets));
  }, [state.budgets, state.isLoaded]);

  const addTransaction = useCallback((t: Transaction) => dispatch({ type: 'ADD_TRANSACTION', transaction: t }), []);
  const deleteTransaction = useCallback((id: string) => dispatch({ type: 'DELETE_TRANSACTION', id }), []);
  const setBudget = useCallback((b: Budget) => dispatch({ type: 'SET_BUDGET', budget: b }), []);
  const deleteBudget = useCallback((id: string) => dispatch({ type: 'DELETE_BUDGET', id }), []);

  const getMonthTransactions = useCallback(
    (month: string) => state.transactions.filter((t) => t.date.startsWith(month)),
    [state.transactions],
  );

  const getMonthSummary = useCallback(
    (month: string) => {
      const txs = state.transactions.filter((t) => t.date.startsWith(month));
      const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      return { income, expense, balance: income - expense };
    },
    [state.transactions],
  );

  const getMonthBudgets = useCallback(
    (month: string) => state.budgets.filter((b) => b.month === month),
    [state.budgets],
  );

  return (
    <BudgetContext.Provider
      value={{ state, addTransaction, deleteTransaction, setBudget, deleteBudget, getMonthTransactions, getMonthSummary, getMonthBudgets }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error('useBudget must be used within BudgetProvider');
  return ctx;
}
