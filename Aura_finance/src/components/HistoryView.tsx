import React, { useState, useMemo } from 'react';
import { AppFinanceData, HistoryEntry } from '../types/finance';
import { calculateMonthlyHistory } from '../utils/calculations';
import { formatCurrency } from '../utils/formatters';
import {
  History as HistoryIcon,
  CalendarDays,
  Clock,
  ArrowRight,
  Trash2,
  TrendingUp,
  TrendingDown,
  Bell,
  PiggyBank,
  Sliders,
  Database,
} from 'lucide-react';

interface HistoryViewProps {
  data: AppFinanceData;
  onOpenMonthInExpenses: (monthKey: string) => void;
  onClearActivityLog: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  data,
  onOpenMonthInExpenses,
  onClearActivityLog,
}) => {
  const { transactions, history, profile } = data;
  const currencySymbol = profile.currencySymbol || '₹';

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const monthlyRows = useMemo(() => calculateMonthlyHistory(transactions), [transactions]);

  const totalAllIncome = useMemo(
    () => monthlyRows.reduce((sum, r) => sum + r.income, 0),
    [monthlyRows]
  );
  const totalAllExpenses = useMemo(
    () => monthlyRows.reduce((sum, r) => sum + r.expenses, 0),
    [monthlyRows]
  );
  const totalAllNet = totalAllIncome - totalAllExpenses;

  const filteredHistory = useMemo(() => {
    if (activeFilter === 'all') return history;
    if (activeFilter === 'money') {
      return history.filter((h) => h.type === 'expense' || h.type === 'income');
    }
    return history.filter((h) => h.type === activeFilter);
  }, [history, activeFilter]);

  const getEntryIcon = (type: HistoryEntry['type']) => {
    switch (type) {
      case 'income':
        return <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'expense':
        return <TrendingDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />;
      case 'bill':
        return <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      case 'goal':
        return <PiggyBank className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />;
      case 'budget':
        return <Sliders className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />;
      default:
        return <Database className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <HistoryIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Money History</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Look back at your monthly totals and see a timeline of every change you made
            </p>
          </div>
        </div>

        {/* All-Time Totals */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              All-Time Money In
            </span>
            <div className="mt-1 text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalAllIncome, currencySymbol, false)}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              All-Time Money Out
            </span>
            <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(totalAllExpenses, currencySymbol, false)}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              All-Time Saved
            </span>
            <div
              className={`mt-1 text-lg font-bold font-mono tabular-nums ${
                totalAllNet >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {totalAllNet >= 0 ? '+' : ''}
              {formatCurrency(totalAllNet, currencySymbol, false)}
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Month-by-Month Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-indigo-500" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Month-by-Month Totals
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any month to open its full list of expenses and income
            </p>
          </div>
        </div>

        {monthlyRows.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
            No monthly history yet. Once you add expenses or income, each month will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 sm:px-6 font-medium">Month</th>
                  <th className="py-3 px-4 text-right font-medium">Money In</th>
                  <th className="py-3 px-4 text-right font-medium">Money Out</th>
                  <th className="py-3 px-4 text-right font-medium">Left Over</th>
                  <th className="py-3 px-4 text-right font-medium">Saved %</th>
                  <th className="py-3 px-4 sm:px-6 text-right font-medium">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {monthlyRows.map((row) => (
                  <tr
                    key={row.monthKey}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900 dark:text-white">
                      {row.label}{' '}
                      <span className="text-[11px] font-normal text-slate-400 ml-1">
                        ({row.transactionCount} {row.transactionCount === 1 ? 'item' : 'items'})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                      {formatCurrency(row.income, currencySymbol, false)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                      {formatCurrency(row.expenses, currencySymbol, false)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-bold ${
                        row.net >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {row.net >= 0 ? '+' : ''}
                      {formatCurrency(row.net, currencySymbol, false)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.savingsRate.toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <button
                        onClick={() => onOpenMonthInExpenses(row.monthKey)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 2: Activity Timeline */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Activity Log
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A step-by-step record of entries, bills paid, and savings updates
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              {[
                { id: 'all', label: 'All' },
                { id: 'money', label: 'Money' },
                { id: 'bill', label: 'Bills' },
                { id: 'goal', label: 'Goals' },
                { id: 'budget', label: 'Budget' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    activeFilter === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {history.length > 0 && (
              confirmClear ? (
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    onClick={() => {
                      onClearActivityLog();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-700"
                  >
                    Confirm Clear
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Log</span>
                </button>
              )
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-12 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
            No activity recorded yet. Every action you take will show up here.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[420px] overflow-y-auto">
            {filteredHistory.map((entry) => (
              <div
                key={entry.id}
                className="px-4 sm:px-6 py-3 flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {getEntryIcon(entry.type)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {entry.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {entry.details} · {new Date(entry.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>

                {entry.amount !== undefined && (
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200 shrink-0 tabular-nums">
                    {formatCurrency(entry.amount, currencySymbol)}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
