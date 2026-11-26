import React, { useState } from 'react';
import { RecurringBill } from '../types/finance';
import {
  calculateBillStatuses,
  getMonthlyBillAmount,
  formatBillFrequency,
  getUrgentBillStatuses,
} from '../utils/calculations';
import { formatCurrency } from '../utils/formatters';
import {
  Calendar,
  CheckCircle2,
  Plus,
  Check,
  Edit2,
  Trash2,
  Zap,
} from 'lucide-react';

interface RecurringBillsViewProps {
  bills: RecurringBill[];
  currencySymbol?: string;
  onOpenNewBill: () => void;
  onEditBill: (bill: RecurringBill) => void;
  onDeleteBill: (id: string) => void;
  onMarkBillPaid: (bill: RecurringBill) => void;
  onToggleBillActive: (id: string) => void;
}

export const RecurringBillsView: React.FC<RecurringBillsViewProps> = ({
  bills,
  currencySymbol = '₹',
  onOpenNewBill,
  onEditBill,
  onDeleteBill,
  onMarkBillPaid,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'urgent' | 'paid' | 'upcoming'>('all');

  const billStatuses = calculateBillStatuses(bills);

  const filteredStatuses = billStatuses.filter((item) => {
    if (filterTab === 'urgent') {
      return getUrgentBillStatuses([item]).length > 0;
    }
    if (filterTab === 'paid') {
      return item.status === 'paid';
    }
    if (filterTab === 'upcoming') {
      return item.status === 'upcoming';
    }
    return true;
  });

  const totalMonthlyCost = bills
    .filter((b) => b.active)
    .reduce((sum, b) => sum + getMonthlyBillAmount(b), 0);

  const urgentCount = getUrgentBillStatuses(billStatuses).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Calendar className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Monthly Bills & Reminders
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Keep track of regular bills, get warned before due dates, and mark bills paid in one click
            </p>
          </div>

          <button
            onClick={onOpenNewBill}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors self-start md:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Bill</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              Total Bills Each Month
            </span>
            <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(totalMonthlyCost, currencySymbol, false)} / mo
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              Bills Tracked
            </span>
            <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {bills.filter((b) => b.active).length} active
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              Bills Needing Attention
            </span>
            <div
              className={`mt-1 text-lg font-bold font-mono ${
                urgentCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {urgentCount > 0 ? `${urgentCount} Due Soon or Late` : 'All Caught Up'}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit text-xs font-medium">
        <button
          onClick={() => setFilterTab('all')}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            filterTab === 'all'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          All Bills ({billStatuses.length})
        </button>
        <button
          onClick={() => setFilterTab('urgent')}
          className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
            filterTab === 'urgent'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span>Due Soon</span>
          {urgentCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
              {urgentCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setFilterTab('upcoming')}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            filterTab === 'upcoming'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Later
        </button>
        <button
          onClick={() => setFilterTab('paid')}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            filterTab === 'paid'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Paid
        </button>
      </div>

      {filteredStatuses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-14 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {bills.length === 0 ? (
            <>
              <p className="font-semibold text-slate-700 dark:text-slate-300">No bills added yet</p>
              <p className="mt-1">Add your rent, phone, or internet bills to get due date reminders.</p>
              <button
                onClick={onOpenNewBill}
                className="mt-3 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
              >
                + Add First Bill
              </button>
            </>
          ) : (
            <p>No bills in this filter.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStatuses.map((item) => {
            const { bill, status, daysUntilDue } = item;
            const isPaid = status === 'paid';
            const isOverdue = status === 'overdue';
            const isDueToday = status === 'due-today';
            const isDueSoon = status === 'due-soon';

            return (
              <div
                key={bill.id}
                className={`rounded-xl border p-4 shadow-sm transition-all flex flex-col justify-between ${
                  isOverdue
                    ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20'
                    : isDueToday
                    ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20'
                    : isPaid
                    ? 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 opacity-80'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {bill.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {bill.category} · Due Day {bill.dueDay}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                        isPaid
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400'
                          : isOverdue
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400'
                          : isDueToday
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                          : isDueSoon
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {isPaid
                        ? 'Paid'
                        : isOverdue
                        ? `${Math.abs(daysUntilDue)}d Late`
                        : isDueToday
                        ? 'Due Today'
                        : isDueSoon
                        ? `Due in ${daysUntilDue}d`
                        : `In ${daysUntilDue} days`}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(bill.amount, currencySymbol, false)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                        {formatBillFrequency(bill)}
                      </span>
                    </div>

                    {bill.autoPay && (
                      <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        <Zap className="w-3 h-3" />
                        Auto-Pay
                      </span>
                    )}
                  </div>

                  {bill.notes && (
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 italic">
                      &ldquo;{bill.notes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditBill(bill)}
                      title="Edit Bill"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteBill(bill.id)}
                      title="Delete Bill"
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {isPaid ? (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Paid on {bill.lastPaidDate}
                    </span>
                  ) : (
                    <button
                      onClick={() => onMarkBillPaid(bill)}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Paid & Log</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
