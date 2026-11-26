import {
  Transaction,
  RecurringBill,
  SavingsGoal,
  CategoryBudget,
  UserFinanceProfile,
} from '../types/finance';
import { getCurrentMonthKey, getDaysRemainingInMonth, formatMonthYear } from './formatters';

export interface DiscretionaryAnalysis {
  monthlyIncome: number;
  fixedBillsTotal: number;
  savingsCommitmentTotal: number;
  essentialBudgetTotal: number;
  totalCommitted: number;
  grossDiscretionary: number;
  discretionarySpentThisMonth: number;
  remainingDiscretionary: number;
  dailySafeSpend: number;
  daysRemaining: number;
  burnRatePercentage: number;
  healthStatus: 'healthy' | 'caution' | 'critical';
}

export interface BillAlertStatus {
  bill: RecurringBill;
  status: 'paid' | 'overdue' | 'due-today' | 'due-soon' | 'upcoming';
  daysUntilDue: number;
  dueDateFormatted: string;
  isUrgent: boolean;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  transactionCount: number;
  budgetLimit?: number;
  isOverBudget?: boolean;
}

export interface MonthlyFinancialSummary {
  monthKey: string;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  topCategory: string;
  discretionary: DiscretionaryAnalysis;
}

export interface MonthlyHistoryRow {
  monthKey: string;
  label: string;
  shortLabel: string;
  income: number;
  expenses: number;
  net: number;
  savingsRate: number;
  transactionCount: number;
}

export const ESSENTIAL_CATEGORIES = new Set<string>([
  'Housing & Rent',
  'Utilities',
  'Groceries',
  'Transportation',
  'Healthcare & Fitness',
  'Education',
  'Debt / Loan',
]);

export function isDiscretionaryCategory(category: string): boolean {
  return !ESSENTIAL_CATEGORIES.has(category);
}

export function getMonthlyBillAmount(bill: RecurringBill): number {
  if (bill.frequency === 'monthly') return bill.amount;
  if (bill.frequency === 'yearly') return bill.amount / 12;
  if (bill.frequency === 'bi-weekly') return bill.amount * 2.16;
  if (bill.frequency === 'weekly') return bill.amount * 4.33;
  if (bill.frequency === 'custom') {
    const interval = Math.max(1, bill.customInterval || 1);
    const unit = bill.customUnit || 'months';
    if (unit === 'days') return bill.amount * (30.44 / interval);
    if (unit === 'weeks') return bill.amount * (4.33 / interval);
    return bill.amount / interval;
  }
  return bill.amount;
}

export function formatBillFrequency(bill: RecurringBill): string {
  if (bill.frequency === 'custom') {
    const interval = Math.max(1, bill.customInterval || 1);
    const unit = bill.customUnit || 'months';
    const singularUnit = unit.slice(0, -1);
    return interval === 1 ? `/every ${singularUnit}` : `/every ${interval} ${unit}`;
  }
  return `/${bill.frequency}`;
}

function parseLocalDateString(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return null;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  const dt = new Date(y, m, d);
  return isNaN(dt.getTime()) ? null : dt;
}

function isBillPaidForCurrentCycle(bill: RecurringBill, now: Date): boolean {
  if (!bill.lastPaidDate) return false;

  const currentYear = now.getFullYear();
  const currentMonthKey = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  if (bill.frequency === 'monthly') {
    return bill.lastPaidDate.startsWith(currentMonthKey);
  }

  if (bill.frequency === 'yearly') {
    return bill.lastPaidDate.startsWith(String(currentYear));
  }

  const paidDate = parseLocalDateString(bill.lastPaidDate);
  if (!paidDate) {
    return bill.lastPaidDate.startsWith(currentMonthKey);
  }

  const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysSincePaid = Math.floor(
    (todayLocal.getTime() - paidDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSincePaid < 0) return true;

  if (bill.frequency === 'weekly') {
    return daysSincePaid < 7;
  }
  if (bill.frequency === 'bi-weekly') {
    return daysSincePaid < 14;
  }
  if (bill.frequency === 'custom') {
    const interval = Math.max(1, bill.customInterval || 1);
    const unit = bill.customUnit || 'months';
    if (unit === 'days') return daysSincePaid < interval;
    if (unit === 'weeks') return daysSincePaid < interval * 7;
    const monthsDiff =
      (now.getFullYear() - paidDate.getFullYear()) * 12 +
      (now.getMonth() - paidDate.getMonth());
    return monthsDiff < interval;
  }

  return bill.lastPaidDate.startsWith(currentMonthKey);
}

function getDueDateForBill(bill: RecurringBill, now: Date): Date {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const paidDate = parseLocalDateString(bill.lastPaidDate);

  // For day/week-based repeating bills that were paid before, advance due date by cycle days
  if (paidDate) {
    let cycleDays = 0;
    if (bill.frequency === 'weekly') cycleDays = 7;
    else if (bill.frequency === 'bi-weekly') cycleDays = 14;
    else if (bill.frequency === 'custom') {
      const interval = Math.max(1, bill.customInterval || 1);
      if (bill.customUnit === 'days') cycleDays = interval;
      else if (bill.customUnit === 'weeks') cycleDays = interval * 7;
    }

    if (cycleDays > 0) {
      const nextDue = new Date(paidDate.getFullYear(), paidDate.getMonth(), paidDate.getDate());
      nextDue.setDate(nextDue.getDate() + cycleDays);
      return nextDue;
    }
  }

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const clampedDueDay = Math.min(Math.max(1, bill.dueDay), daysInMonth);
  return new Date(currentYear, currentMonth, clampedDueDay);
}

export function calculateDiscretionaryIncome(
  profile: UserFinanceProfile,
  transactions: Transaction[],
  recurringBills: RecurringBill[],
  savingsGoals: SavingsGoal[],
  selectedMonthKey = getCurrentMonthKey()
): DiscretionaryAnalysis {
  const monthTransactions = transactions.filter((t) => t.date.startsWith(selectedMonthKey));
  const actualIncomeThisMonth = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyIncome =
    actualIncomeThisMonth > 0 ? actualIncomeThisMonth : profile.monthlyEstimatedIncome || 0;

  const activeBills = recurringBills.filter((b) => b.active);
  const fixedBillsTotal = activeBills.reduce((sum, b) => sum + getMonthlyBillAmount(b), 0);

  const savingsCommitmentTotal = savingsGoals.reduce((sum, g) => {
    if (g.currentAmount < g.targetAmount) {
      return sum + (g.monthlyContributionCommitment || 0);
    }
    return sum;
  }, 0);

  const essentialBudgetTotal = (profile.categoryBudgets || [])
    .filter((b) => b.isEssential)
    .reduce((sum, b) => sum + b.monthlyLimit, 0);

  const totalCommitted = fixedBillsTotal + savingsCommitmentTotal + essentialBudgetTotal;
  const grossDiscretionary = Math.max(0, monthlyIncome - totalCommitted);

  // Exclude recurring bill payments and savings goal transfers so they aren't deducted twice
  const discretionarySpentThisMonth = monthTransactions
    .filter(
      (t) =>
        t.type === 'expense' &&
        !t.isRecurring &&
        !t.isSavingsTransfer &&
        isDiscretionaryCategory(t.category)
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const remainingDiscretionary = grossDiscretionary - discretionarySpentThisMonth;
  const daysRemaining = getDaysRemainingInMonth();
  const dailySafeSpend = Math.max(0, remainingDiscretionary / daysRemaining);

  const burnRatePercentage =
    grossDiscretionary > 0
      ? Math.min(200, (discretionarySpentThisMonth / grossDiscretionary) * 100)
      : discretionarySpentThisMonth > 0
      ? 100
      : 0;

  let healthStatus: 'healthy' | 'caution' | 'critical' = 'healthy';
  if (remainingDiscretionary < 0 || (grossDiscretionary > 0 && burnRatePercentage >= 95)) {
    healthStatus = 'critical';
  } else if (burnRatePercentage >= 75) {
    healthStatus = 'caution';
  }

  return {
    monthlyIncome,
    fixedBillsTotal,
    savingsCommitmentTotal,
    essentialBudgetTotal,
    totalCommitted,
    grossDiscretionary,
    discretionarySpentThisMonth,
    remainingDiscretionary,
    dailySafeSpend,
    daysRemaining,
    burnRatePercentage,
    healthStatus,
  };
}

export function calculateBillStatuses(bills: RecurringBill[], referenceDate = new Date()): BillAlertStatus[] {
  const now = referenceDate;
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();

  return bills
    .filter((b) => b.active)
    .map((bill) => {
      const dueDate = getDueDateForBill(bill, now);
      const todayLocal = new Date(currentYear, currentMonth, currentDay);
      const diffMs = dueDate.getTime() - todayLocal.getTime();
      const daysUntilDue = Math.round(diffMs / (1000 * 60 * 60 * 24));

      const isPaid = isBillPaidForCurrentCycle(bill, now);

      let status: 'paid' | 'overdue' | 'due-today' | 'due-soon' | 'upcoming';
      let isUrgent = false;

      if (isPaid) {
        status = 'paid';
      } else if (daysUntilDue < 0) {
        status = 'overdue';
        isUrgent = true;
      } else if (daysUntilDue === 0) {
        status = 'due-today';
        isUrgent = true;
      } else if (daysUntilDue <= bill.reminderDaysBefore) {
        status = 'due-soon';
        isUrgent = daysUntilDue <= 3;
      } else {
        status = 'upcoming';
      }

      const formattedDueDate = new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        day: 'numeric',
      }).format(dueDate);

      return {
        bill,
        status,
        daysUntilDue,
        dueDateFormatted: formattedDueDate,
        isUrgent,
      };
    })
    .sort((a, b) => {
      const order = { overdue: 0, 'due-today': 1, 'due-soon': 2, upcoming: 3, paid: 4 };
      if (order[a.status] !== order[b.status]) {
        return order[a.status] - order[b.status];
      }
      return a.daysUntilDue - b.daysUntilDue;
    });
}

export function getUrgentBillStatuses(statuses: BillAlertStatus[]): BillAlertStatus[] {
  return statuses.filter(
    (b) =>
      b.status !== 'paid' &&
      (b.status === 'overdue' || b.status === 'due-today' || b.status === 'due-soon')
  );
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  budgets: CategoryBudget[] = [],
  monthKey = getCurrentMonthKey()
): CategoryBreakdownItem[] {
  const monthExpenses = transactions.filter(
    (t) => t.type === 'expense' && (monthKey === 'all' || t.date.startsWith(monthKey))
  );

  const totalExpense = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const budgetMap = new Map(budgets.map((b) => [b.category, b.monthlyLimit]));

  const map = new Map<string, { amount: number; count: number }>();

  monthExpenses.forEach((t) => {
    const existing = map.get(t.category) || { amount: 0, count: 0 };
    map.set(t.category, {
      amount: existing.amount + t.amount,
      count: existing.count + 1,
    });
  });

  const items: CategoryBreakdownItem[] = [];
  map.forEach((value, category) => {
    const budgetLimit = budgetMap.get(category as any);
    items.push({
      category,
      amount: value.amount,
      percentage: totalExpense > 0 ? (value.amount / totalExpense) * 100 : 0,
      transactionCount: value.count,
      budgetLimit,
      isOverBudget: budgetLimit && budgetLimit > 0 ? value.amount > budgetLimit : false,
    });
  });

  return items.sort((a, b) => b.amount - a.amount);
}

export function calculateMonthlySummary(
  profile: UserFinanceProfile,
  transactions: Transaction[],
  recurringBills: RecurringBill[],
  savingsGoals: SavingsGoal[],
  monthKey = getCurrentMonthKey()
): MonthlyFinancialSummary {
  const monthTransactions = transactions.filter((t) => t.date.startsWith(monthKey));

  const actualIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = actualIncome > 0 ? actualIncome : profile.monthlyEstimatedIncome || 0;

  const totalExpenses = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.max(0, (netSavings / totalIncome) * 100) : 0;

  const breakdown = calculateCategoryBreakdown(transactions, profile.categoryBudgets, monthKey);
  const topCategory = breakdown.length > 0 ? breakdown[0].category : 'None yet';

  const discretionary = calculateDiscretionaryIncome(
    profile,
    transactions,
    recurringBills,
    savingsGoals,
    monthKey
  );

  return {
    monthKey,
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate,
    topCategory,
    discretionary,
  };
}

export function calculateMonthlyHistory(transactions: Transaction[]): MonthlyHistoryRow[] {
  const map = new Map<string, { income: number; expenses: number; count: number }>();

  transactions.forEach((t) => {
    if (!t.date || t.date.length < 7) return;
    const monthKey = t.date.substring(0, 7);
    const existing = map.get(monthKey) || { income: 0, expenses: 0, count: 0 };
    if (t.type === 'income') {
      existing.income += t.amount;
    } else {
      existing.expenses += t.amount;
    }
    existing.count += 1;
    map.set(monthKey, existing);
  });

  const rows: MonthlyHistoryRow[] = [];
  map.forEach((val, monthKey) => {
    const net = val.income - val.expenses;
    const savingsRate = val.income > 0 ? Math.max(0, (net / val.income) * 100) : 0;
    const [y, m] = monthKey.split('-');
    const d = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
    const shortLabel = new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      year: '2-digit',
    }).format(d);

    rows.push({
      monthKey,
      label: formatMonthYear(monthKey),
      shortLabel,
      income: val.income,
      expenses: val.expenses,
      net,
      savingsRate,
      transactionCount: val.count,
    });
  });

  return rows.sort((a, b) => b.monthKey.localeCompare(a.monthKey));
}

export function calculateSavingsGoalProjection(goal: SavingsGoal) {
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  const progressPercent =
    goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
      : 0;

  const now = new Date();
  const targetDate = parseLocalDateString(goal.targetDate) || new Date(goal.targetDate);
  const isValidDate = !isNaN(targetDate.getTime());
  const monthsRemaining = isValidDate
    ? Math.max(
        1,
        (targetDate.getFullYear() - now.getFullYear()) * 12 +
          (targetDate.getMonth() - now.getMonth())
      )
    : 1;

  const requiredMonthlyContribution = remainingAmount / monthsRemaining;
  const isCompleted = goal.currentAmount >= goal.targetAmount;
  const isOnTrack = goal.monthlyContributionCommitment >= requiredMonthlyContribution;

  return {
    remainingAmount,
    progressPercent,
    monthsRemaining,
    requiredMonthlyContribution,
    isCompleted,
    isOnTrack,
  };
}
