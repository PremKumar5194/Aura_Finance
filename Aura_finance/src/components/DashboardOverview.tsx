import React from 'react';
import {
  AppFinanceData,
  Transaction,
  RecurringBill,
} from '../types/finance';
import {
  calculateDiscretionaryIncome,
  calculateBillStatuses,
  calculateCategoryBreakdown,
  calculateMonthlySummary,
  getUrgentBillStatuses,
} from '../utils/calculations';
import { formatCurrency, formatDate } from '../utils/formatters';
import { DonutExpenseChart } from './charts/FinanceCharts';
import {
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  PiggyBank,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

interface DashboardOverviewProps {
  data: AppFinanceData;
  onNavigateTab: (tab: string) => void;
  onOpenNewTransaction: () => void;
  onMarkBillPaid: (bill: RecurringBill) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  data,
  onNavigateTab,
  onOpenNewTransaction,
  onMarkBillPaid,
  onSelectTransaction,
}) => {
  const { profile, transactions, recurringBills, savingsGoals } = data;
  const currencySymbol = profile.currencySymbol || '₹';

  const discretionary = calculateDiscretionaryIncome(
    profile,
    transactions,
    recurringBills,
    savingsGoals
  );
  const billStatuses = calculateBillStatuses(recurringBills);
  const categoryBreakdown = calculateCategoryBreakdown(transactions, profile.categoryBudgets);
  const monthlySummary = calculateMonthlySummary(
    profile,
    transactions,
    recurringBills,
    savingsGoals
  );

  const urgentBills = getUrgentBillStatuses(billStatuses);
  const totalSavingsAccumulated = savingsGoals.reduce((sum, g) => sum + g.currentAmount, 0);

  const hasAnyData =
    transactions.length > 0 ||
    recurringBills.length > 0 ||
    savingsGoals.length > 0 ||
    profile.monthlyEstimatedIncome > 0;

  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-16 lg:pb-0 animate-in fade-in duration-200">
      {/* 1. Welcome Card when starting clean */}
      {!hasAnyData && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-500/10 via-indigo-500/5 to-transparent p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-400 mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Clean Workspace Ready</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Welcome to Your Finance Hub
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-xl leading-relaxed">
              Start by entering your monthly income in Budget, adding recurring bills, or logging your first transaction.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigateTab('budget')}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
            >
              Set Monthly Income
            </button>
            <button
              onClick={onOpenNewTransaction}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-500/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add First Entry</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Executive Financial Hero Card */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              <span>Remaining Discretionary</span>
              <span aria-hidden="true">·</span>
              <span>{discretionary.daysRemaining} days left</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white tracking-tight">
                {formatCurrency(discretionary.remainingDiscretionary, currencySymbol, false)}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  discretionary.healthStatus === 'healthy'
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                    : discretionary.healthStatus === 'caution'
                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                }`}
              >
                {discretionary.healthStatus === 'healthy'
                  ? 'Healthy Budget'
                  : discretionary.healthStatus === 'caution'
                  ? 'Getting Low'
                  : 'Over Budget'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Out of{' '}
              <strong className="font-mono text-slate-700 dark:text-slate-300">
                {formatCurrency(discretionary.grossDiscretionary, currencySymbol, false)}
              </strong>{' '}
              free spending pool after bills, savings, and essential needs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            {/* Daily Runway Badge */}
            <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-left">
              <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                Safe Daily Spending
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5">
                {formatCurrency(discretionary.dailySafeSpend, currencySymbol, true)}{' '}
                <span className="text-xs font-sans text-slate-500 dark:text-slate-400 font-normal">
                  / day
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('budget')}
              className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <span>Manage Budget</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4-KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-5">
          {/* KPI 1: Income */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Monthly Income</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(discretionary.monthlyIncome, currencySymbol, false)}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500">
              {monthlySummary.savingsRate.toFixed(1)}% saved this month
            </div>
          </div>

          {/* KPI 2: Fixed Bills */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CreditCard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Monthly Bills</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(discretionary.fixedBillsTotal, currencySymbol, false)}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500">
              {recurringBills.filter((b) => b.active).length} active bills
            </div>
          </div>

          {/* KPI 3: Savings Plan */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <PiggyBank className="w-3.5 h-3.5 text-teal-500 shrink-0" />
              <span>Savings Targets</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(discretionary.savingsCommitmentTotal, currencySymbol, false)}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500">
              {formatCurrency(totalSavingsAccumulated, currencySymbol, false)} saved so far
            </div>
          </div>

          {/* KPI 4: Basic Needs */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Basic Needs</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(discretionary.essentialBudgetTotal, currencySymbol, false)}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500">
              Groceries, rent & utilities
            </div>
          </div>
        </div>
      </div>

      {/* 3. Urgent Bill Reminders Banner */}
      {urgentBills.length > 0 && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200/60 dark:border-amber-900/40">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Bill Reminders ({urgentBills.length} Due Soon or Late)
                </h3>
                <p className="text-xs text-amber-700 dark:text-amber-300/80">
                  Click the checkmark to mark paid and log it as an expense in one click.
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('bills')}
              className="self-start sm:self-center flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:text-amber-950 dark:hover:text-amber-100"
            >
              <span>View all bills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-3">
            {urgentBills.map((item) => (
              <div
                key={item.bill.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/60 dark:border-amber-800/40 shadow-2xs"
              >
                <div className="min-w-0 mr-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {item.bill.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.status === 'due-today' ? (
                      <span className="font-bold text-rose-600 dark:text-rose-400">Due Today</span>
                    ) : item.status === 'overdue' ? (
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        {Math.abs(item.daysUntilDue)}d Overdue
                      </span>
                    ) : (
                      <span>Due in {item.daysUntilDue}d ({item.dueDateFormatted})</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                    {formatCurrency(item.bill.amount, currencySymbol, false)}
                  </span>
                  <button
                    onClick={() => onMarkBillPaid(item.bill)}
                    title="Mark paid and add to expenses"
                    className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Balanced 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Spending Breakdown Donut (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Spending by Category
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Where your money went this month
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('analytics')}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
            >
              <span>Detailed Charts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="py-4">
            <DonutExpenseChart items={categoryBreakdown} currencySymbol={currencySymbol} />
          </div>
        </div>

        {/* Right Column: Recent Transactions (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Recent Activity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Latest logged entries
                </p>
              </div>
              <button
                onClick={() => onNavigateTab('transactions')}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
              >
                <span>All Expenses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List */}
            {recentTransactions.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {recentTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';

                  return (
                    <div
                      key={tx.id}
                      onClick={() => onSelectTransaction(tx)}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 px-2 rounded-xl transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isIncome
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {tx.description}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                            <span>{tx.category}</span>
                            <span className="mx-1">·</span>
                            <span>{formatDate(tx.date)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`font-mono font-bold text-xs tabular-nums ${
                            isIncome
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatCurrency(tx.amount, currencySymbol)}
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500">
                          {tx.paymentMethod}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No transactions logged yet.
                </p>
                <button
                  onClick={onOpenNewTransaction}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs shadow-indigo-500/20 transition-colors"
                >
                  Log First Entry
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <button
              onClick={onOpenNewTransaction}
              className="w-full py-2.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-500 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add New Transaction</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
