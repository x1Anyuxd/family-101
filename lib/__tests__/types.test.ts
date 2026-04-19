import { describe, it, expect } from 'vitest';
import {
  formatAmount, formatDate, formatMonthLabel, getCurrentMonth,
  getMonthFromDate, getCategoryById, ALL_CATEGORIES,
  EXPENSE_CATEGORIES, INCOME_CATEGORIES,
} from '../types';

describe('formatAmount', () => {
  it('formats integer amounts', () => {
    expect(formatAmount(1000)).toBe('1,000');
  });
  it('formats decimal amounts', () => {
    expect(formatAmount(99.5)).toBe('99.5');
  });
  it('formats zero', () => {
    expect(formatAmount(0)).toBe('0');
  });
});

describe('formatDate', () => {
  it('returns M/D format', () => {
    const result = formatDate('2026-04-15');
    expect(result).toMatch(/4\//);
  });
});

describe('formatMonthLabel', () => {
  it('formats month label', () => {
    expect(formatMonthLabel('2026-04')).toBe('2026年4月');
  });
});

describe('getCurrentMonth', () => {
  it('returns YYYY-MM format', () => {
    const m = getCurrentMonth();
    expect(m).toMatch(/^\d{4}-\d{2}$/);
  });
});

describe('getMonthFromDate', () => {
  it('extracts month from date', () => {
    expect(getMonthFromDate('2026-04-15')).toBe('2026-04');
  });
});

describe('getCategoryById', () => {
  it('finds expense category', () => {
    const cat = getCategoryById('food');
    expect(cat).toBeDefined();
    expect(cat?.name).toBe('餐飲');
    expect(cat?.type).toBe('expense');
  });
  it('finds income category', () => {
    const cat = getCategoryById('salary');
    expect(cat).toBeDefined();
    expect(cat?.name).toBe('薪資');
    expect(cat?.type).toBe('income');
  });
  it('returns undefined for unknown id', () => {
    expect(getCategoryById('unknown_xyz')).toBeUndefined();
  });
});

describe('categories', () => {
  it('has 10 expense categories', () => {
    expect(EXPENSE_CATEGORIES).toHaveLength(10);
  });
  it('has 4 income categories', () => {
    expect(INCOME_CATEGORIES).toHaveLength(4);
  });
  it('all categories have required fields', () => {
    for (const cat of ALL_CATEGORIES) {
      expect(cat.id).toBeTruthy();
      expect(cat.name).toBeTruthy();
      expect(cat.icon).toBeTruthy();
      expect(cat.color).toBeTruthy();
      expect(['income', 'expense']).toContain(cat.type);
    }
  });
});
