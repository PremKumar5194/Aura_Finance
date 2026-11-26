import { AppFinanceData, CategoryBudget } from '../types/finance';

export const DEFAULT_CATEGORY_BUDGETS: CategoryBudget[] = [
  { category: 'Housing & Rent', monthlyLimit: 0, isEssential: true },
  { category: 'Groceries', monthlyLimit: 0, isEssential: true },
  { category: 'Utilities', monthlyLimit: 0, isEssential: true },
  { category: 'Transportation', monthlyLimit: 0, isEssential: true },
  { category: 'Healthcare & Fitness', monthlyLimit: 0, isEssential: true },
  { category: 'Dining & Takeout', monthlyLimit: 0, isEssential: false },
  { category: 'Entertainment', monthlyLimit: 0, isEssential: false },
  { category: 'Shopping & Goods', monthlyLimit: 0, isEssential: false },
  { category: 'Subscriptions', monthlyLimit: 0, isEssential: false },
  { category: 'Personal Care', monthlyLimit: 0, isEssential: false },
  { category: 'Travel', monthlyLimit: 0, isEssential: false },
  { category: 'Miscellaneous', monthlyLimit: 0, isEssential: false },
];

export const EMPTY_FINANCE_DATA: AppFinanceData = {
  version: 2,
  updatedAt: new Date().toISOString(),
  profile: {
    userName: 'Personal Account',
    currency: 'INR',
    currencySymbol: '₹',
    monthlyEstimatedIncome: 0,
    themePreference: 'dark',
    categoryBudgets: DEFAULT_CATEGORY_BUDGETS,
  },
  recurringBills: [],
  savingsGoals: [],
  transactions: [],
  history: [],
};
