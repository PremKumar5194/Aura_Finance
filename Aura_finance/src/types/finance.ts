export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Housing & Rent'
  | 'Utilities'
  | 'Groceries'
  | 'Dining & Takeout'
  | 'Transportation'
  | 'Healthcare & Fitness'
  | 'Entertainment'
  | 'Shopping & Goods'
  | 'Subscriptions'
  | 'Personal Care'
  | 'Education'
  | 'Investments'
  | 'Travel'
  | 'Miscellaneous';

export type IncomeCategory =
  | 'Primary Salary'
  | 'Freelance & Side Work'
  | 'Investment Returns'
  | 'Bonus'
  | 'Rental Income'
  | 'Gifts & Other';

export type Category = ExpenseCategory | IncomeCategory | string;

export type PaymentMethod =
  | 'Credit Card'
  | 'Debit Card'
  | 'Bank Transfer'
  | 'Cash'
  | 'Digital Wallet';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes?: string;
  isRecurring?: boolean;
  isSavingsTransfer?: boolean;
  tags?: string[];
  createdAt: string;
}

export type BillFrequency = 'monthly' | 'yearly' | 'bi-weekly' | 'weekly' | 'custom';

export interface RecurringBill {
  id: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  frequency: BillFrequency;
  customInterval?: number;
  customUnit?: 'days' | 'weeks' | 'months';
  dueDay: number; // 1-31 (day of month)
  startDate?: string;
  autoPay: boolean;
  reminderDaysBefore: number;
  lastPaidDate?: string; // YYYY-MM-DD
  paymentUrl?: string;
  notes?: string;
  active: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  category:
    | 'Emergency Fund'
    | 'Home Savings'
    | 'Vacation'
    | 'Car / Vehicle'
    | 'Retirement'
    | 'Tech Upgrade'
    | 'Education'
    | 'Other';
  priority: 'high' | 'medium' | 'low';
  monthlyContributionCommitment: number;
  notes?: string;
  createdAt: string;
}

export interface CategoryBudget {
  category: ExpenseCategory;
  monthlyLimit: number;
  isEssential: boolean; // Must-pay items deducted before extra spending money
}

export interface HistoryEntry {
  id: string;
  type: 'expense' | 'income' | 'bill' | 'goal' | 'budget' | 'data';
  title: string;
  details: string;
  amount?: number;
  timestamp: string;
}

export interface UserFinanceProfile {
  userName: string;
  currency: string;
  currencySymbol: string;
  monthlyEstimatedIncome: number;
  themePreference: 'light' | 'dark' | 'system';
  categoryBudgets: CategoryBudget[];
}

export interface AppFinanceData {
  profile: UserFinanceProfile;
  transactions: Transaction[];
  recurringBills: RecurringBill[];
  savingsGoals: SavingsGoal[];
  history: HistoryEntry[];
  version: number;
  updatedAt: string;
}
