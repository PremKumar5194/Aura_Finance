import React, { useState } from 'react';
import { SavingsGoal } from '../types/finance';
import { calculateSavingsGoalProjection } from '../utils/calculations';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportSavingsGoalsToCSV } from '../utils/exportUtils';
import {
  PiggyBank,
  Download,
  Plus,
  Edit2,
  Trash2,
  DollarSign,
} from 'lucide-react';

interface SavingsGoalsViewProps {
  goals: SavingsGoal[];
  currencySymbol?: string;
  onOpenNewGoal: () => void;
  onEditGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateGoalAmount: (goalId: string, delta: number) => void;
}

export const SavingsGoalsView: React.FC<SavingsGoalsViewProps> = ({
  goals,
  currencySymbol = '₹',
  onOpenNewGoal,
  onEditGoal,
  onDeleteGoal,
  onUpdateGoalAmount,
}) => {
  const [depositModalGoal, setDepositModalGoal] = useState<SavingsGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('100');

  const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
  const monthlyCommitmentTotal = goals.reduce(
    (sum, g) => sum + (g.monthlyContributionCommitment || 0),
    0
  );

  const handleApplyDeposit = (isDeposit: boolean) => {
    if (!depositModalGoal) return;
    const val = parseFloat(depositAmount);
    if (!isNaN(val) && val > 0) {
      onUpdateGoalAmount(depositModalGoal.id, isDeposit ? val : -val);
      setDepositModalGoal(null);
      setDepositAmount('100');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                <PiggyBank className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Long-Term Savings Goals
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Track your savings progress, check how much to save each month, and download your goals as a spreadsheet
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportSavingsGoalsToCSV(goals)}
              disabled={goals.length === 0}
              title="Download savings goals as CSV"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Goals CSV</span>
            </button>

            <button
              onClick={onOpenNewGoal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Goal</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              Total Saved So Far
            </span>
            <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {formatCurrency(totalSaved, currencySymbol, false)}
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Goal: {formatCurrency(totalTarget, currencySymbol, false)} ({overallProgress.toFixed(1)}%)
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              Monthly Savings Plan
            </span>
            <div className="mt-1 text-lg font-bold font-mono tabular-nums text-teal-600 dark:text-teal-400">
              {formatCurrency(monthlyCommitmentTotal, currencySymbol, false)} / mo
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Reserved in your monthly budget
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">Goals Reached</span>
            <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {goals.filter((g) => g.currentAmount >= g.targetAmount).length} of {goals.length} Done
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {goals.length - goals.filter((g) => g.currentAmount >= g.targetAmount).length} still growing
            </p>
          </div>
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-14 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            No savings goals yet
          </p>
          <p className="mt-1">Create a goal for an emergency fund, trip, or big purchase.</p>
          <button
            onClick={onOpenNewGoal}
            className="mt-3 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
          >
            + Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const proj = calculateSavingsGoalProjection(goal);

            return (
              <div
                key={goal.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {goal.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {goal.category} · Priority: {goal.priority}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        proj.isCompleted
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400'
                          : proj.isOnTrack
                          ? 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-400'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                      }`}
                    >
                      {proj.isCompleted ? 'Done' : proj.isOnTrack ? 'On Track' : 'Behind'}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between font-mono tabular-nums">
                    <div>
                      <span className="text-2xl font-bold text-slate-900 dark:text-white">
                        {formatCurrency(goal.currentAmount, currencySymbol, false)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5 font-sans">
                        of {formatCurrency(goal.targetAmount, currencySymbol, false)}
                      </span>
                    </div>
                    <span className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                      {proj.progressPercent}%
                    </span>
                  </div>

                  <div className="mt-3 relative">
                    <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${proj.progressPercent}%` }}
                        className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      />
                    </div>

                    <div className="relative flex justify-between text-[9px] text-slate-400 font-mono mt-1 px-1">
                      <span>0%</span>
                      <span>25%</span>
                      <span>50%</span>
                      <span>75%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50">
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        Goal Date
                      </span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                        {formatDate(goal.targetDate)} ({proj.monthsRemaining} mo left)
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        Needed Each Month
                      </span>
                      <p className="font-semibold font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                        {formatCurrency(proj.requiredMonthlyContribution, currencySymbol, false)} / mo
                      </p>
                    </div>
                  </div>

                  {goal.notes && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 italic">
                      &ldquo;{goal.notes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditGoal(goal)}
                      title="Edit Goal"
                      className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteGoal(goal.id)}
                      title="Delete Goal"
                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => setDepositModalGoal(goal)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                  >
                    <DollarSign className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Add / Take Money</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {depositModalGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 max-w-sm w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Update Savings: {depositModalGoal.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saved so far: {formatCurrency(depositModalGoal.currentAmount, currencySymbol)}
            </p>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Amount ({currencySymbol})
              </label>
              <input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="100"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleApplyDeposit(true)}
                className="py-2 px-3 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
              >
                + Add Money
              </button>
              <button
                type="button"
                onClick={() => handleApplyDeposit(false)}
                className="py-2 px-3 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-colors"
              >
                - Take Money
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDepositModalGoal(null)}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white pt-1"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
