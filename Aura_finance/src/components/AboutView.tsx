import React, { useState } from 'react';
import { AppFinanceData } from '../types/finance';
import { exportDataAsJSON, validateImportedData } from '../utils/exportUtils';
import {
  Info,
  Wallet,
  Calculator,
  PieChart,
  Calendar,
  PiggyBank,
  History as HistoryIcon,
  Moon,
  Download,
  Upload,
  Trash2,
  AlertCircle,
  HardDrive,
} from 'lucide-react';

interface AboutViewProps {
  data: AppFinanceData;
  onImportData: (imported: AppFinanceData) => void;
  onResetAllData: () => void;
  onNavigateTab: (tab: string) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  data,
  onImportData,
  onResetAllData,
  onNavigateTab,
}) => {
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (validateImportedData(parsed)) {
          onImportData(parsed);
          setImportError(null);
        } else {
          setImportError('This file does not look like a valid AuraFinance backup.');
        }
      } catch {
        setImportError('Could not read this file. Make sure it is a valid JSON backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const features = [
    {
      tab: 'overview',
      icon: Wallet,
      title: '1. Home',
      desc: 'Shows your quick numbers at a glance: how much spending money you have left, your monthly income, upcoming bill warnings, and your latest entries.',
    },
    {
      tab: 'budget',
      icon: Calculator,
      title: '2. Budget (Leftover Money Calculator)',
      desc: 'Automatically subtracts your monthly bills, savings goals, and basic needs limits from your income. It also tells you how much is safe to spend each day.',
    },
    {
      tab: 'transactions',
      icon: Wallet,
      title: '3. Expenses (Money In & Out)',
      desc: 'Add, edit, search, and sort every purchase or paycheck. Group items by category (like Groceries or Rent), add tags, and download your list as a CSV spreadsheet.',
    },
    {
      tab: 'analytics',
      icon: PieChart,
      title: '4. Charts (Spending Habits)',
      desc: 'Easy-to-read charts showing which categories take the most money, your monthly income compared to spending, basic needs vs. extras, and payment methods.',
    },
    {
      tab: 'bills',
      icon: Calendar,
      title: '5. Bills & Reminders',
      desc: 'Track regular bills like rent, phone, or internet. Get alerts when a bill is late, due today, or due soon, and mark it paid in one click.',
    },
    {
      tab: 'goals',
      icon: PiggyBank,
      title: '6. Savings Goals & Export',
      desc: 'Set targets for big plans like an emergency fund or trip. See progress bars, how much to save each month to finish on time, and export your goals to CSV.',
    },
    {
      tab: 'history',
      icon: HistoryIcon,
      title: '7. History (Monthly Totals & Activity Log)',
      desc: 'Look back at every month side by side to see how much you earned, spent, and saved, plus a full timeline of every change you made in the app.',
    },
    {
      tab: 'about',
      icon: Moon,
      title: '8. Currency Converter (INR ⇄ USD) & Dark Mode',
      desc: 'Seamlessly convert all your money amounts between Indian Rupee (₹) and US Dollar ($) with live exchange rates, toggle Dark/Light mode, and keep everything 100% private in browser storage.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Intro Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
            <Info className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              About AuraFinance
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed max-w-3xl">
              AuraFinance is a simple, personal money tracker made to help you see where your money goes, remember upcoming bills, grow your savings, and know how much extra money is safe to spend each day—without confusing words or clutter.
            </p>
          </div>
        </div>
      </div>

      {/* How Each Feature Works */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            All Features Explained
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any card below to jump straight to that part of the app
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.title}
                onClick={() => onNavigateTab(feat.tab)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-indigo-500/50 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feat.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Where Data Is Saved & Backup Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <div className="flex items-start gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Your Data & Backups
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              All numbers you enter are saved privately on this device inside your browser&apos;s storage. You can download a backup file anytime to keep a safe copy or move to another device.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={() => exportDataAsJSON(data)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Backup (JSON)</span>
          </button>

          <label className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore from Backup</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>

          {confirmReset ? (
            <div className="flex items-center gap-2 ml-auto text-xs">
              <span className="text-rose-600 dark:text-rose-400 font-medium">
                Delete everything?
              </span>
              <button
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                Yes, Clear All
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="ml-auto flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Start Fresh (Clear All Data)</span>
            </button>
          )}
        </div>

        {importError && (
          <p className="text-xs text-rose-500 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{importError}</span>
          </p>
        )}
      </div>
    </div>
  );
};
