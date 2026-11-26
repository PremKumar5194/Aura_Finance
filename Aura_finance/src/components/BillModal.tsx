import React, { useState, useEffect } from 'react';
import { RecurringBill, ExpenseCategory, BillFrequency } from '../types/finance';
import { generateId } from '../utils/formatters';
import { X } from 'lucide-react';

interface BillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (bill: RecurringBill) => void;
  initialBill?: RecurringBill | null;
  currencySymbol?: string;
}

const BILL_CATEGORIES: ExpenseCategory[] = [
  'Housing & Rent',
  'Utilities',
  'Subscriptions',
  'Healthcare & Fitness',
  'Transportation',
  'Groceries',
  'Entertainment',
  'Personal Care',
  'Education',
  'Miscellaneous',
];

export const BillModal: React.FC<BillModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialBill,
  currencySymbol = '₹',
}) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Utilities');
  const [frequency, setFrequency] = useState<BillFrequency>('monthly');
  const [customInterval, setCustomInterval] = useState('3');
  const [customUnit, setCustomUnit] = useState<'days' | 'weeks' | 'months'>('months');
  const [dueDay, setDueDay] = useState('1');
  const [autoPay, setAutoPay] = useState(false);
  const [reminderDaysBefore, setReminderDaysBefore] = useState('3');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (initialBill) {
      setName(initialBill.name);
      setAmount(initialBill.amount.toString());
      setCategory(initialBill.category);
      setFrequency(initialBill.frequency);
      setCustomInterval(String(initialBill.customInterval || 3));
      setCustomUnit(initialBill.customUnit || 'months');
      setDueDay(initialBill.dueDay.toString());
      setAutoPay(initialBill.autoPay);
      setReminderDaysBefore(initialBill.reminderDaysBefore.toString());
      setNotes(initialBill.notes || '');
    } else {
      setName('');
      setAmount('');
      setCategory('Utilities');
      setFrequency('monthly');
      setCustomInterval('3');
      setCustomUnit('months');
      setDueDay('1');
      setAutoPay(false);
      setReminderDaysBefore('3');
      setNotes('');
    }
  }, [initialBill, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    const parsedDueDay = parseInt(dueDay, 10);
    const parsedRemindDays = parseInt(reminderDaysBefore, 10);
    const parsedInterval = parseInt(customInterval, 10);

    if (isNaN(parsedAmount) || parsedAmount <= 0) return;
    if (!name.trim()) return;

    const bill: RecurringBill = {
      id: initialBill ? initialBill.id : generateId('bill'),
      name: name.trim(),
      amount: parsedAmount,
      category,
      frequency,
      customInterval:
        frequency === 'custom'
          ? Math.max(1, isNaN(parsedInterval) ? 1 : parsedInterval)
          : undefined,
      customUnit: frequency === 'custom' ? customUnit : undefined,
      dueDay: Math.max(1, Math.min(31, isNaN(parsedDueDay) ? 1 : parsedDueDay)),
      autoPay,
      reminderDaysBefore: isNaN(parsedRemindDays) ? 3 : parsedRemindDays,
      notes: notes.trim() || undefined,
      lastPaidDate: initialBill?.lastPaidDate,
      active: true,
    };

    onSave(bill);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full shadow-2xl p-6 relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {initialBill ? 'Edit Bill' : 'Add Monthly Bill'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-medium text-slate-700 dark:text-slate-300">Bill Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter bill name"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Amount ({currencySymbol}) *
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-400">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-7 pr-3 py-2 font-mono font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">How Often</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as BillFrequency)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="monthly">Every Month</option>
                <option value="yearly">Every Year</option>
                <option value="bi-weekly">Every 2 Weeks</option>
                <option value="weekly">Every Week</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          {frequency === 'custom' && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
              <label className="font-medium text-slate-700 dark:text-slate-300 block">
                Repeat Every
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="1"
                  max="365"
                  required
                  value={customInterval}
                  onChange={(e) => setCustomInterval(e.target.value)}
                  className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value as 'days' | 'weeks' | 'months')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {BILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Day Due (1–31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                required
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="mt-1 w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Warn Me (Days Before)
              </label>
              <input
                type="number"
                min="0"
                max="14"
                value={reminderDaysBefore}
                onChange={(e) => setReminderDaysBefore(e.target.value)}
                className="mt-1 w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="pt-4 flex items-center gap-2">
              <input
                type="checkbox"
                id="autoPayCheck"
                checked={autoPay}
                onChange={(e) => setAutoPay(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-700"
              />
              <label
                htmlFor="autoPayCheck"
                className="font-medium text-slate-700 dark:text-slate-300 select-none cursor-pointer"
              >
                Auto-Pay On
              </label>
            </div>
          </div>

          <div>
            <label className="font-medium text-slate-700 dark:text-slate-300">Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any extra details"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm transition-colors"
            >
              {initialBill ? 'Save Changes' : 'Save Bill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
