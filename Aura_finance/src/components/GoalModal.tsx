import React, { useState, useEffect } from 'react';
import { SavingsGoal } from '../types/finance';
import { generateId } from '../utils/formatters';
import { X } from 'lucide-react';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: SavingsGoal) => void;
  initialGoal?: SavingsGoal | null;
  currencySymbol?: string;
}

const GOAL_CATEGORIES: Array<SavingsGoal['category']> = [
  'Emergency Fund',
  'Home Savings',
  'Vacation',
  'Car / Vehicle',
  'Retirement',
  'Tech Upgrade',
  'Education',
  'Other',
];

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialGoal,
  currencySymbol = '₹',
}) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [targetDate, setTargetDate] = useState('2027-12-31');
  const [category, setCategory] = useState<SavingsGoal['category']>('Emergency Fund');
  const [priority, setPriority] = useState<SavingsGoal['priority']>('medium');
  const [monthlyContributionCommitment, setMonthlyContributionCommitment] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (initialGoal) {
      setName(initialGoal.name);
      setTargetAmount(initialGoal.targetAmount.toString());
      setCurrentAmount(initialGoal.currentAmount.toString());
      setTargetDate(initialGoal.targetDate);
      setCategory(initialGoal.category);
      setPriority(initialGoal.priority);
      setMonthlyContributionCommitment(initialGoal.monthlyContributionCommitment.toString());
      setNotes(initialGoal.notes || '');
    } else {
      setName('');
      setTargetAmount('');
      setCurrentAmount('0');
      setTargetDate('2027-12-31');
      setCategory('Emergency Fund');
      setPriority('medium');
      setMonthlyContributionCommitment('');
      setNotes('');
    }
  }, [initialGoal, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(targetAmount);
    const parsedCurrent = parseFloat(currentAmount);
    const parsedMonthly = parseFloat(monthlyContributionCommitment);

    if (isNaN(parsedTarget) || parsedTarget <= 0) return;
    if (!name.trim()) return;

    const goal: SavingsGoal = {
      id: initialGoal ? initialGoal.id : generateId('goal'),
      name: name.trim(),
      targetAmount: parsedTarget,
      currentAmount: isNaN(parsedCurrent) ? 0 : Math.max(0, parsedCurrent),
      targetDate,
      category,
      priority,
      monthlyContributionCommitment: isNaN(parsedMonthly) ? 0 : Math.max(0, parsedMonthly),
      notes: notes.trim() || undefined,
      createdAt: initialGoal?.createdAt || new Date().toISOString(),
    };

    onSave(goal);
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
          {initialGoal ? 'Edit Savings Goal' : 'New Savings Goal'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-medium text-slate-700 dark:text-slate-300">Goal Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter goal name"
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Goal Amount ({currencySymbol}) *
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-400">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  step="1"
                  required
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="0"
                  className="w-full pl-7 pr-3 py-2 font-mono font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Saved So Far ({currencySymbol})
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-400">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  step="1"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  placeholder="0"
                  className="w-full pl-7 pr-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {GOAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">Importance</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">Goal Date *</label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="font-medium text-slate-700 dark:text-slate-300">
                Save Monthly ({currencySymbol})
              </label>
              <input
                type="number"
                value={monthlyContributionCommitment}
                onChange={(e) => setMonthlyContributionCommitment(e.target.value)}
                placeholder="0"
                className="mt-1 w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="font-medium text-slate-700 dark:text-slate-300">Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes"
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
              {initialGoal ? 'Save Changes' : 'Save Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
