import { SavingsGoal, Transaction, AppFinanceData } from '../types/finance';
import { calculateSavingsGoalProjection } from './calculations';

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSavingsGoalsToCSV(goals: SavingsGoal[]) {
  const headers = [
    'Goal Name',
    'Category',
    'Priority',
    'Target Amount',
    'Saved So Far',
    'Left to Save',
    'Progress (%)',
    'Target Date',
    'Months Left',
    'Monthly Plan',
    'Needed Monthly',
    'Status',
    'Notes',
  ];

  const rows = goals.map((g) => {
    const proj = calculateSavingsGoalProjection(g);
    return [
      `"${g.name.replace(/"/g, '""')}"`,
      `"${g.category}"`,
      `"${g.priority}"`,
      g.targetAmount.toFixed(2),
      g.currentAmount.toFixed(2),
      proj.remainingAmount.toFixed(2),
      `${proj.progressPercent}%`,
      g.targetDate,
      proj.monthsRemaining,
      g.monthlyContributionCommitment.toFixed(2),
      proj.requiredMonthlyContribution.toFixed(2),
      proj.isCompleted ? '"Done"' : proj.isOnTrack ? '"On Track"' : '"Behind"',
      `"${(g.notes || '').replace(/"/g, '""')}"`,
    ];
  });

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const filename = `savings-goals-${new Date().toISOString().slice(0, 10)}.csv`;
  downloadFile(csvContent, filename, 'text/csv;charset=utf-8;');
}

export function exportTransactionsToCSV(transactions: Transaction[]) {
  const headers = [
    'Date',
    'Type',
    'Category',
    'Description',
    'Amount',
    'Payment Method',
    'Recurring',
    'Tags',
    'Notes',
  ];

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  const rows = sorted.map((t) => [
    t.date,
    t.type,
    `"${t.category.replace(/"/g, '""')}"`,
    `"${t.description.replace(/"/g, '""')}"`,
    t.amount.toFixed(2),
    `"${t.paymentMethod}"`,
    t.isRecurring ? 'Yes' : 'No',
    `"${(t.tags || []).join('; ')}"`,
    `"${(t.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const filename = `money-history-${new Date().toISOString().slice(0, 10)}.csv`;
  downloadFile(csvContent, filename, 'text/csv;charset=utf-8;');
}

export function exportDataAsJSON(data: AppFinanceData) {
  const jsonContent = JSON.stringify(data, null, 2);
  const filename = `aurafinance-backup-${new Date().toISOString().slice(0, 10)}.json`;
  downloadFile(jsonContent, filename, 'application/json');
}

export function validateImportedData(parsed: unknown): parsed is AppFinanceData {
  if (!parsed || typeof parsed !== 'object') return false;
  const obj = parsed as Record<string, unknown>;
  return (
    Array.isArray(obj.transactions) &&
    Array.isArray(obj.recurringBills) &&
    Array.isArray(obj.savingsGoals) &&
    typeof obj.profile === 'object' &&
    obj.profile !== null
  );
}
