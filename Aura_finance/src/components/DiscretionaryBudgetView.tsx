import React, { useState, useEffect } from 'react';
import {
  AppFinanceData,
  CategoryBudget,
  UserFinanceProfile,
} from '../types/finance';
import {
  calculateDiscretionaryIncome,
  calculateCategoryBreakdown,
} from '../utils/calculations';
import { formatCurrency, getDaysRemainingInMonth } from '../utils/formatters';
import { Calculator, Sliders, Sparkles } from 'lucide-react';

interface DiscretionaryBudgetViewProps {
  data: AppFinanceData;
  onUpdateProfile: (updatedProfile: UserFinanceProfile) => void;
  onNavigateTab: (tab: string) => void;
}

export const DiscretionaryBudgetView: React.FC<DiscretionaryBudgetViewProps> = ({
  data,
  onUpdateProfile,
  onNavigateTab,
}) => {
  const { profile, transactions, recurringBills, savingsGoals } = data;
  const currencySymbol = profile.currencySymbol || '₹';

  const discretionary = calculateDiscretionaryIncome(
    profile,
    transactions,
    recurringBills,
    savingsGoals
  );
  const categoryBreakdown = calculateCategoryBreakdown(transactions, profile.categoryBudgets);

  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [tempIncome, setTempIncome] = useState(profile.monthlyEstimatedIncome.toString());

  const [editingBudgets, setEditingBudgets] = useState<CategoryBudget[]>(
    profile.categoryBudgets || []
  );
  const [isEditingBudgets, setIsEditingBudgets] = useState(false);

  useEffect(() => {
    setTempIncome(profile.monthlyEstimatedIncome.toString());
    setEditingBudgets(profile.categoryBudgets || []);
  }, [profile]);

  const handleSaveIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(tempIncome);
    if (!isNaN(val) && val >= 0) {
      onUpdateProfile({
        ...profile,
        monthlyEstimatedIncome: val,
      });
      setIsEditingIncome(false);
    }
  };

  const handleBudgetLimitChange = (category: string, newLimit: number) => {
    setEditingBudgets((prev) =>
      prev.map((b) => (b.category === category ? { ...b, monthlyLimit: Math.max(0, newLimit) } : b))
    );
  };

  const handleSaveBudgets = () => {
    onUpdateProfile({
      ...profile,
      categoryBudgets: editingBudgets,
    });
    setIsEditingBudgets(false);
  };

  const daysPassed = new Date().getDate();
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const daysRemaining = getDaysRemainingInMonth();

  const actualDailyBurn = discretionary.discretionarySpentThisMonth / Math.max(1, daysPassed);
  const projectedSurplus = discretionary.grossDiscretionary - actualDailyBurn * daysInMonth;

  return (
    <div className="space-y-6">
      {/* Header & Simple Math */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Calculator className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Monthly Budget & Leftover Money
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              This tool subtracts your bills, savings plans, and must-pay needs from your income to show how much free money you can spend safely.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isEditingIncome ? (
              <form onSubmit={handleSaveIncome} className="flex items-center gap-2">
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={tempIncome}
                    onChange={(e) => setTempIncome(e.target.value)}
                    className="w-32 pl-6 pr-2 py-1 text-xs font-mono font-bold rounded-lg border border-indigo-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="0"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingIncome(false)}
                  className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsEditingIncome(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Set Monthly Income</span>
              </button>
            )}
          </div>
        </div>

        {/* 5-Step Math Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>1. Money In</span>
                <span className="text-emerald-500 font-bold">+</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(discretionary.monthlyIncome, currencySymbol, false)}
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              Paychecks and money earned
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>2. Monthly Bills</span>
                <span className="text-rose-500 font-bold">-</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400">
                {formatCurrency(discretionary.fixedBillsTotal, currencySymbol, false)}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{recurringBills.filter((b) => b.active).length} active bills</span>
              <button
                onClick={() => onNavigateTab('bills')}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
              >
                Open
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>3. Savings Plan</span>
                <span className="text-teal-500 font-bold">-</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-teal-600 dark:text-teal-400">
                {formatCurrency(discretionary.savingsCommitmentTotal, currencySymbol, false)}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{savingsGoals.length} savings {savingsGoals.length === 1 ? 'goal' : 'goals'}</span>
              <button
                onClick={() => onNavigateTab('goals')}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
              >
                Open
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
                <span>4. Basic Needs</span>
                <span className="text-amber-500 font-bold">-</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                {formatCurrency(discretionary.essentialBudgetTotal, currencySymbol, false)}
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              Limits set on basic needs below
            </p>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between text-xs text-indigo-900 dark:text-indigo-300 font-medium">
                <span>= Left to Spend</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">Free</span>
              </div>
              <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                {formatCurrency(discretionary.remainingDiscretionary, currencySymbol, false)}
              </div>
            </div>
            <p className="text-[11px] text-indigo-700 dark:text-indigo-300/80 mt-2">
              Out of {formatCurrency(discretionary.grossDiscretionary, currencySymbol, false)} starting budget
            </p>
          </div>
        </div>
      </div>

      {/* Daily Spend Pace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Daily Spending Limit & Pace
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shows how much you can safely spend each day for the rest of this month
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                Day {daysPassed} of {daysInMonth}
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {daysRemaining} days left
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Safe Daily Limit
              </span>
              <div className="text-lg font-bold font-mono text-indigo-600 dark:text-indigo-400 mt-1">
                {formatCurrency(discretionary.dailySafeSpend, currencySymbol, true)} / day
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Stay under this to finish the month on budget
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Your Daily Average
              </span>
              <div className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1">
                {formatCurrency(actualDailyBurn, currencySymbol, true)} / day
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Based on {daysPassed} days so far this month
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Expected Month End
              </span>
              <div
                className={`text-lg font-bold font-mono mt-1 ${
                  projectedSurplus >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {projectedSurplus >= 0 ? '+' : ''}
                {formatCurrency(projectedSurplus, currencySymbol, false)}
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {projectedSurplus >= 0 ? 'Extra money left at month end' : 'Spending faster than planned'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Extra Spending Used ({discretionary.burnRatePercentage.toFixed(1)}%)
              </span>
              <span className="font-mono text-slate-900 dark:text-white font-semibold">
                {formatCurrency(discretionary.discretionarySpentThisMonth, currencySymbol)} of{' '}
                {formatCurrency(discretionary.grossDiscretionary, currencySymbol)}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, discretionary.burnRatePercentage)}%` }}
                className={`h-full transition-all duration-300 rounded-full ${
                  discretionary.burnRatePercentage > 90
                    ? 'bg-rose-500'
                    : discretionary.burnRatePercentage > 70
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">How This Helps</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
              When you set aside your fixed bills, savings goals, and must-pay needs first, you know the exact amount left over for fun, eating out, and shopping without worrying about running short.
            </p>
          </div>

          <div className="p-3 mt-4 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/40 text-xs text-indigo-900 dark:text-indigo-300">
            <strong>Tip:</strong> Set your basic needs limits below (like Groceries and Rent) so your leftover spending amount stays accurate.
          </div>
        </div>
      </div>

      {/* Category Spending Limits */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Monthly Category Limits
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare what you spent so far against the monthly limit you set for each group
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isEditingBudgets ? (
              <>
                <button
                  onClick={handleSaveBudgets}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
                >
                  Save Limits
                </button>
                <button
                  onClick={() => {
                    setEditingBudgets(profile.categoryBudgets || []);
                    setIsEditingBudgets(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditingBudgets(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Edit Limits</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(isEditingBudgets ? editingBudgets : profile.categoryBudgets || []).map((b) => {
            const actualItem = categoryBreakdown.find((c) => c.category === b.category);
            const actualSpent = actualItem ? actualItem.amount : 0;
            const percentSpent = b.monthlyLimit > 0 ? (actualSpent / b.monthlyLimit) * 100 : 0;
            const isOver = b.monthlyLimit > 0 && actualSpent > b.monthlyLimit;

            return (
              <div
                key={b.category}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                      {b.category}
                    </h3>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {b.isEssential ? 'Basic Need' : 'Extra / Lifestyle'}
                    </span>
                  </div>

                  {isOver && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400 shrink-0">
                      Over Limit
                    </span>
                  )}
                </div>

                {isEditingBudgets ? (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs font-mono text-slate-400">{currencySymbol}</span>
                    <input
                      type="number"
                      min="0"
                      value={b.monthlyLimit}
                      onChange={(e) =>
                        handleBudgetLimitChange(b.category, parseFloat(e.target.value) || 0)
                      }
                      className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(actualSpent, currencySymbol, false)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                        {b.monthlyLimit > 0
                          ? `Limit: ${formatCurrency(b.monthlyLimit, currencySymbol, false)}`
                          : 'No limit set'}
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, percentSpent)}%` }}
                        className={`h-full rounded-full ${
                          isOver
                            ? 'bg-rose-500'
                            : percentSpent > 80
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
