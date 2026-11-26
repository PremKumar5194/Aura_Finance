import React, { useState, useMemo } from 'react';
import { AppFinanceData } from '../types/finance';
import {
  calculateCategoryBreakdown,
  calculateMonthlyHistory,
  isDiscretionaryCategory,
} from '../utils/calculations';
import {
  formatCurrency,
  getCurrentMonthKey,
  formatMonthYear,
} from '../utils/formatters';
import { DonutExpenseChart, MonthlyTrajectoryChart } from './charts/FinanceCharts';
import { PieChart } from 'lucide-react';

interface VisualAnalyticsViewProps {
  data: AppFinanceData;
}

export const VisualAnalyticsView: React.FC<VisualAnalyticsViewProps> = ({ data }) => {
  const { profile, transactions } = data;
  const currencySymbol = profile.currencySymbol || '₹';

  const currentMonthKey = getCurrentMonthKey();
  const [selectedPeriod, setSelectedPeriod] = useState<string>(currentMonthKey);

  const availableMonths = useMemo(() => {
    const set = new Set<string>([currentMonthKey]);
    transactions.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        set.add(t.date.substring(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [transactions, currentMonthKey]);

  const periodExpenses = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.type === 'expense' &&
          (selectedPeriod === 'all' || t.date.startsWith(selectedPeriod))
      ),
    [transactions, selectedPeriod]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, profile.categoryBudgets, selectedPeriod),
    [transactions, profile.categoryBudgets, selectedPeriod]
  );

  const totalSpent = periodExpenses.reduce((sum, t) => sum + t.amount, 0);
  const expenseCount = periodExpenses.length;
  const avgTicket = expenseCount > 0 ? totalSpent / expenseCount : 0;
  const topCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0].category : 'None yet';

  const paymentMethodMap = new Map<string, number>();
  periodExpenses.forEach((t) => {
    paymentMethodMap.set(
      t.paymentMethod,
      (paymentMethodMap.get(t.paymentMethod) || 0) + t.amount
    );
  });

  const paymentMethods = Array.from(paymentMethodMap.entries()).map(([method, amount]) => ({
    method,
    amount,
    percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
  }));

  const essentialTotal = periodExpenses
    .filter((t) => !isDiscretionaryCategory(t.category))
    .reduce((sum, t) => sum + t.amount, 0);

  const lifestyleTotal = periodExpenses
    .filter((t) => isDiscretionaryCategory(t.category))
    .reduce((sum, t) => sum + t.amount, 0);

  const essentialPercent = totalSpent > 0 ? (essentialTotal / totalSpent) * 100 : 0;
  const lifestylePercent = totalSpent > 0 ? (lifestyleTotal / totalSpent) * 100 : 0;

  const monthlyHistory = calculateMonthlyHistory(transactions).slice(0, 6).reverse();
  const chartLabels = monthlyHistory.map((m) => m.shortLabel);
  const chartIncomes = monthlyHistory.map((m) => m.income);
  const chartExpenses = monthlyHistory.map((m) => m.expenses);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Spending Charts</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Easy visual charts showing your spending habits and patterns
            </p>
          </div>
        </div>

        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 self-start sm:self-auto"
        >
          {availableMonths.map((m) => (
            <option key={m} value={m}>
              {m === currentMonthKey ? `This Month (${formatMonthYear(m)})` : formatMonthYear(m)}
            </option>
          ))}
          <option value="all">All Time</option>
        </select>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {selectedPeriod === 'all' ? 'Total Spent (All Time)' : 'Spent This Period'}
          </span>
          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(totalSpent, currencySymbol, false)}
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
            Across {expenseCount} {expenseCount === 1 ? 'purchase' : 'purchases'}
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Top Category
          </span>
          <div className="mt-1 text-xl font-bold text-indigo-600 dark:text-indigo-400 truncate">
            {topCategory}
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
            Where most money went
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Average Purchase
          </span>
          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(avgTicket, currencySymbol, false)}
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
            Average cost per expense
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Extras Share
          </span>
          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {lifestylePercent.toFixed(1)}%
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
            Extras vs {essentialPercent.toFixed(1)}% basic needs
          </p>
        </div>
      </div>

      {/* Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Spending by Category
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover over any slice to see how much you spent
            </p>
          </div>

          <DonutExpenseChart items={categoryBreakdown} currencySymbol={currencySymbol} />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Monthly Income vs. Spending
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare money coming in and going out each month
            </p>
          </div>

          <MonthlyTrajectoryChart
            monthLabels={chartLabels}
            incomes={chartIncomes}
            expenses={chartExpenses}
            currencySymbol={currencySymbol}
          />
        </div>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Needs vs. Extras
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Must-pay basics compared with fun and extra spending
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
              <span className="text-slate-700 dark:text-slate-300 font-sans font-medium">
                Basic Needs ({essentialPercent.toFixed(1)}%)
              </span>
              <span className="font-bold text-slate-900 dark:text-white">
                {formatCurrency(essentialTotal, currencySymbol)}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, essentialPercent)}%` }}
                className="h-full bg-indigo-500 rounded-full"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono tabular-nums pt-2">
              <span className="text-slate-700 dark:text-slate-300 font-sans font-medium">
                Extras & Fun ({lifestylePercent.toFixed(1)}%)
              </span>
              <span className="font-bold text-violet-600 dark:text-violet-400">
                {formatCurrency(lifestyleTotal, currencySymbol)}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, lifestylePercent)}%` }}
                className="h-full bg-violet-500 rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">How You Paid</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown by card, cash, bank transfer, or digital wallet
            </p>
          </div>

          {paymentMethods.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
              Add expenses to see your payment methods here.
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              {paymentMethods.map((pm) => (
                <div key={pm.method} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {pm.method}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(pm.amount, currencySymbol, false)}{' '}
                      <span className="text-[11px] text-slate-400 font-normal">
                        ({pm.percentage.toFixed(1)}%)
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, pm.percentage)}%` }}
                      className="h-full bg-teal-500 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
