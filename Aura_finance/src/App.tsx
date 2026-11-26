import React, { useState, useEffect, useRef } from 'react';
import {
  AppFinanceData,
  Transaction,
  RecurringBill,
  SavingsGoal,
  UserFinanceProfile,
  HistoryEntry,
} from './types/finance';
import {
  loadLocalFinanceData,
  saveLocalFinanceData,
  resetLocalFinanceData,
} from './services/localStore';
import {
  calculateBillStatuses,
  getUrgentBillStatuses,
  formatBillFrequency,
} from './utils/calculations';
import {
  generateId,
  formatCurrency,
  getTodayLocalDateString,
} from './utils/formatters';
import { convertFinanceData, ActiveCurrency } from './utils/currencies';

import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { DashboardOverview } from './components/DashboardOverview';
import { DiscretionaryBudgetView } from './components/DiscretionaryBudgetView';
import { TransactionsView } from './components/TransactionsView';
import { VisualAnalyticsView } from './components/VisualAnalyticsView';
import { RecurringBillsView } from './components/RecurringBillsView';
import { SavingsGoalsView } from './components/SavingsGoalsView';
import { HistoryView } from './components/HistoryView';
import { AboutView } from './components/AboutView';
import { TransactionModal } from './components/TransactionModal';
import { BillModal } from './components/BillModal';
import { GoalModal } from './components/GoalModal';
import { CurrencyModal } from './components/CurrencyModal';

export default function App() {
  const [data, setData] = useState<AppFinanceData>(() => loadLocalFinanceData());
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [expenseMonthFilter, setExpenseMonthFilter] = useState<string>('all');

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('aurafinance_theme');
      if (stored) return stored === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<RecurringBill | null>(null);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('aurafinance_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('aurafinance_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const showToast = (msg: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const commitData = (newData: AppFinanceData) => {
    setData(newData);
    saveLocalFinanceData(newData);
  };

  const createHistoryEntry = (
    type: HistoryEntry['type'],
    title: string,
    details: string,
    amount?: number
  ): HistoryEntry => ({
    id: generateId('hist'),
    type,
    title,
    details,
    amount,
    timestamp: new Date().toISOString(),
  });

  const currencyCode = data.profile.currency || 'INR';
  const currencySymbol = data.profile.currencySymbol || '₹';

  const handleConvertCurrency = (
    targetCurrency: ActiveCurrency,
    exchangeRate: number,
    convertAllAmounts: boolean
  ) => {
    const fromCurrency = (data.profile.currency === 'USD' ? 'USD' : 'INR') as ActiveCurrency;
    const targetSymbol = targetCurrency === 'USD' ? '$' : '₹';

    if (convertAllAmounts) {
      const convertedData = convertFinanceData(data, targetCurrency, exchangeRate);
      const entry = createHistoryEntry(
        'data',
        `Converted Currency: ${fromCurrency} → ${targetCurrency} (${targetSymbol})`,
        `Applied rate: 1 USD = ₹${exchangeRate.toFixed(2)}`
      );
      commitData({
        ...convertedData,
        history: [entry, ...(convertedData.history || [])],
      });
      showToast(`Converted all amounts to ${targetCurrency} (${targetSymbol})!`);
    } else {
      const updatedProfile: UserFinanceProfile = {
        ...data.profile,
        currency: targetCurrency,
        currencySymbol: targetSymbol,
      };
      const entry = createHistoryEntry(
        'data',
        `Changed Display Currency to ${targetCurrency} (${targetSymbol})`,
        'Amounts were kept unchanged'
      );
      commitData({
        ...data,
        profile: updatedProfile,
        history: [entry, ...(data.history || [])],
        updatedAt: new Date().toISOString(),
      });
      showToast(`Currency symbol set to ${targetCurrency} (${targetSymbol})`);
    }
  };

  // --- Profile / Budget ---
  const handleUpdateProfile = (updatedProfile: UserFinanceProfile) => {
    const entry = createHistoryEntry(
      'budget',
      'Updated Budget Settings',
      `Monthly income set to ${formatCurrency(updatedProfile.monthlyEstimatedIncome, currencySymbol, false)}`
    );
    commitData({
      ...data,
      profile: updatedProfile,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast('Budget saved.');
  };

  // --- Transactions ---
  const handleSaveTransaction = (tx: Transaction) => {
    const exists = data.transactions.some((t) => t.id === tx.id);
    const updatedTransactions = exists
      ? data.transactions.map((t) => (t.id === tx.id ? tx : t))
      : [tx, ...data.transactions];

    const entry = createHistoryEntry(
      tx.type,
      exists
        ? `Edited ${tx.type === 'income' ? 'Income' : 'Expense'}: ${tx.description}`
        : `Added ${tx.type === 'income' ? 'Income' : 'Expense'}: ${tx.description}`,
      `${tx.category} · ${tx.date}`,
      tx.amount
    );

    commitData({
      ...data,
      transactions: updatedTransactions,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast(exists ? 'Entry updated.' : 'Entry saved.');
  };

  const handleDeleteTransaction = (id: string) => {
    const target = data.transactions.find((t) => t.id === id);
    const updatedTransactions = data.transactions.filter((t) => t.id !== id);
    const entry = createHistoryEntry(
      target?.type || 'expense',
      `Deleted Entry: ${target?.description || 'Item'}`,
      target ? `${target.category} · ${target.date}` : 'Removed from list',
      target?.amount
    );

    commitData({
      ...data,
      transactions: updatedTransactions,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast('Entry deleted.');
  };

  // --- Recurring Bills ---
  const handleSaveBill = (bill: RecurringBill) => {
    const exists = data.recurringBills.some((b) => b.id === bill.id);
    const updatedBills = exists
      ? data.recurringBills.map((b) => (b.id === bill.id ? bill : b))
      : [...data.recurringBills, bill];

    const freqLabel = formatBillFrequency(bill).replace('/', '');
    const entry = createHistoryEntry(
      'bill',
      exists ? `Updated Bill: ${bill.name}` : `Added Bill: ${bill.name}`,
      `Due day ${bill.dueDay} · ${freqLabel}`,
      bill.amount
    );

    commitData({
      ...data,
      recurringBills: updatedBills,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast(exists ? 'Bill updated.' : 'Bill added.');
  };

  const handleDeleteBill = (id: string) => {
    const target = data.recurringBills.find((b) => b.id === id);
    const updatedBills = data.recurringBills.filter((b) => b.id !== id);
    const entry = createHistoryEntry(
      'bill',
      `Deleted Bill: ${target?.name || 'Bill'}`,
      'Removed from bills list',
      target?.amount
    );

    commitData({
      ...data,
      recurringBills: updatedBills,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast('Bill deleted.');
  };

  const handleToggleBillActive = (id: string) => {
    const updatedBills = data.recurringBills.map((b) =>
      b.id === id ? { ...b, active: !b.active } : b
    );
    commitData({
      ...data,
      recurringBills: updatedBills,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleMarkBillPaid = (bill: RecurringBill) => {
    const today = getTodayLocalDateString();
    const updatedBills = data.recurringBills.map((b) =>
      b.id === bill.id ? { ...b, lastPaidDate: today } : b
    );

    const newTx: Transaction = {
      id: generateId('tx_bill'),
      type: 'expense',
      amount: bill.amount,
      category: bill.category,
      description: `Paid Bill: ${bill.name}`,
      date: today,
      paymentMethod: bill.autoPay ? 'Bank Transfer' : 'Credit Card',
      isRecurring: true,
      notes: `Monthly bill: ${bill.name}`,
      createdAt: new Date().toISOString(),
    };

    const entry = createHistoryEntry(
      'bill',
      `Paid Bill: ${bill.name}`,
      `Logged as an expense for ${today}`,
      bill.amount
    );

    commitData({
      ...data,
      recurringBills: updatedBills,
      transactions: [newTx, ...data.transactions],
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast(`Marked ${bill.name} as paid!`);
  };

  // --- Savings Goals ---
  const handleSaveGoal = (goal: SavingsGoal) => {
    const exists = data.savingsGoals.some((g) => g.id === goal.id);
    const updatedGoals = exists
      ? data.savingsGoals.map((g) => (g.id === goal.id ? goal : g))
      : [...data.savingsGoals, goal];

    const entry = createHistoryEntry(
      'goal',
      exists ? `Updated Goal: ${goal.name}` : `Created Goal: ${goal.name}`,
      `Target date ${goal.targetDate}`,
      goal.targetAmount
    );

    commitData({
      ...data,
      savingsGoals: updatedGoals,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast(exists ? 'Goal updated.' : 'Goal created.');
  };

  const handleDeleteGoal = (id: string) => {
    const target = data.savingsGoals.find((g) => g.id === id);
    const updatedGoals = data.savingsGoals.filter((g) => g.id !== id);
    const entry = createHistoryEntry(
      'goal',
      `Deleted Goal: ${target?.name || 'Goal'}`,
      'Removed savings goal',
      target?.currentAmount
    );

    commitData({
      ...data,
      savingsGoals: updatedGoals,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast('Goal deleted.');
  };

  const handleUpdateGoalAmount = (goalId: string, delta: number) => {
    const targetGoal = data.savingsGoals.find((g) => g.id === goalId);
    if (!targetGoal) return;

    const newAmount = Math.max(0, targetGoal.currentAmount + delta);
    const updatedGoals = data.savingsGoals.map((g) =>
      g.id === goalId ? { ...g, currentAmount: newAmount } : g
    );

    let updatedTransactions = data.transactions;
    if (delta > 0) {
      const today = getTodayLocalDateString();
      const tx: Transaction = {
        id: generateId('tx_sav'),
        type: 'expense',
        amount: delta,
        category: 'Investments',
        description: `Saved toward ${targetGoal.name}`,
        date: today,
        paymentMethod: 'Bank Transfer',
        isSavingsTransfer: true,
        notes: `Added to ${targetGoal.name}`,
        createdAt: new Date().toISOString(),
      };
      updatedTransactions = [tx, ...data.transactions];
    }

    const entry = createHistoryEntry(
      'goal',
      delta > 0 ? `Added Money to ${targetGoal.name}` : `Took Money from ${targetGoal.name}`,
      `New balance: ${formatCurrency(newAmount, currencySymbol, false)}`,
      Math.abs(delta)
    );

    commitData({
      ...data,
      savingsGoals: updatedGoals,
      transactions: updatedTransactions,
      history: [entry, ...(data.history || [])],
      updatedAt: new Date().toISOString(),
    });

    showToast(
      delta > 0
        ? `Added ${currencySymbol}${delta} to ${targetGoal.name}!`
        : `Took ${currencySymbol}${Math.abs(delta)} from ${targetGoal.name}.`
    );
  };

  // --- History & Data Management ---
  const handleClearActivityLog = () => {
    commitData({
      ...data,
      history: [],
      updatedAt: new Date().toISOString(),
    });
    showToast('Activity log cleared.');
  };

  const handleImportData = (imported: AppFinanceData) => {
    const entry = createHistoryEntry(
      'data',
      'Restored Backup File',
      `Loaded ${imported.transactions.length} entries`
    );
    commitData({
      ...imported,
      history: [entry, ...(imported.history || [])],
      updatedAt: new Date().toISOString(),
    });
    showToast('Backup restored!');
  };

  const handleResetAllData = () => {
    const fresh = resetLocalFinanceData();
    setData(fresh);
    showToast('All data cleared.');
  };

  const billStatuses = calculateBillStatuses(data.recurringBills);
  const urgentBillsCount = getUrgentBillStatuses(billStatuses).length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Modern Desktop Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab !== 'transactions') {
            setExpenseMonthFilter('all');
          }
          setCurrentTab(tab);
        }}
        activeBillAlertsCount={urgentBillsCount}
        currencyCode={currencyCode}
        currencySymbol={currencySymbol}
        onOpenCurrencySelector={() => setIsCurrencyModalOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenNewTransaction={() => {
          setEditingTransaction(null);
          setIsTxModalOpen(true);
        }}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          currentTab={currentTab}
          onTabChange={(tab) => {
            if (tab !== 'transactions') {
              setExpenseMonthFilter('all');
            }
            setCurrentTab(tab);
          }}
          isDarkMode={isDarkMode}
          onToggleDarkMode={toggleDarkMode}
          onOpenNewTransaction={() => {
            setEditingTransaction(null);
            setIsTxModalOpen(true);
          }}
          activeBillAlertsCount={urgentBillsCount}
          currencyCode={currencyCode}
          currencySymbol={currencySymbol}
          onOpenCurrencySelector={() => setIsCurrencyModalOpen(true)}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentTab === 'overview' && (
          <DashboardOverview
            data={data}
            onNavigateTab={setCurrentTab}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsTxModalOpen(true);
            }}
            onMarkBillPaid={handleMarkBillPaid}
            onSelectTransaction={(tx) => {
              setEditingTransaction(tx);
              setIsTxModalOpen(true);
            }}
          />
        )}

        {currentTab === 'budget' && (
          <DiscretionaryBudgetView
            data={data}
            onUpdateProfile={handleUpdateProfile}
            onNavigateTab={setCurrentTab}
          />
        )}

        {currentTab === 'transactions' && (
          <TransactionsView
            transactions={data.transactions}
            currencySymbol={currencySymbol}
            initialMonthFilter={expenseMonthFilter}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsTxModalOpen(true);
            }}
            onEditTransaction={(tx) => {
              setEditingTransaction(tx);
              setIsTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {currentTab === 'analytics' && <VisualAnalyticsView data={data} />}

        {currentTab === 'bills' && (
          <RecurringBillsView
            bills={data.recurringBills}
            currencySymbol={currencySymbol}
            onOpenNewBill={() => {
              setEditingBill(null);
              setIsBillModalOpen(true);
            }}
            onEditBill={(bill) => {
              setEditingBill(bill);
              setIsBillModalOpen(true);
            }}
            onDeleteBill={handleDeleteBill}
            onMarkBillPaid={handleMarkBillPaid}
            onToggleBillActive={handleToggleBillActive}
          />
        )}

        {currentTab === 'goals' && (
          <SavingsGoalsView
            goals={data.savingsGoals}
            currencySymbol={currencySymbol}
            onOpenNewGoal={() => {
              setEditingGoal(null);
              setIsGoalModalOpen(true);
            }}
            onEditGoal={(goal) => {
              setEditingGoal(goal);
              setIsGoalModalOpen(true);
            }}
            onDeleteGoal={handleDeleteGoal}
            onUpdateGoalAmount={handleUpdateGoalAmount}
          />
        )}

        {currentTab === 'history' && (
          <HistoryView
            data={data}
            onOpenMonthInExpenses={(monthKey) => {
              setExpenseMonthFilter(monthKey);
              setCurrentTab('transactions');
            }}
            onClearActivityLog={handleClearActivityLog}
          />
        )}

        {currentTab === 'about' && (
          <AboutView
            data={data}
            onImportData={handleImportData}
            onResetAllData={handleResetAllData}
            onNavigateTab={setCurrentTab}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">AuraFinance</span>
            <span>·</span>
            <span>Saved privately on this device</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentTab('history')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              History
            </button>
            <span>·</span>
            <button
              onClick={() => setCurrentTab('about')}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              About & Backups
            </button>
            <span>·</span>
            <button
              onClick={toggleDarkMode}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {isDarkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </footer>
      </div>

      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
        initialTransaction={editingTransaction}
        currencySymbol={currencySymbol}
      />

      <BillModal
        isOpen={isBillModalOpen}
        onClose={() => {
          setIsBillModalOpen(false);
          setEditingBill(null);
        }}
        onSave={handleSaveBill}
        initialBill={editingBill}
        currencySymbol={currencySymbol}
      />

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={handleSaveGoal}
        initialGoal={editingGoal}
        currencySymbol={currencySymbol}
      />

      <CurrencyModal
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        currentCurrency={currencyCode}
        currentSymbol={currencySymbol}
        totalTransactionsCount={data.transactions.length}
        totalBillsCount={data.recurringBills.length}
        onConvertCurrency={handleConvertCurrency}
      />

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-4 py-2.5 rounded-xl shadow-2xl border border-slate-700 dark:border-slate-200 text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <span className="w-2 h-2 rounded-full bg-indigo-500" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
