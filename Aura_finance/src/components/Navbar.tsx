import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Plus,
  Wallet,
  ArrowRightLeft,
  Menu,
  X,
  LayoutDashboard,
  Calculator,
  Receipt,
  PieChart,
  CalendarClock,
  Target,
  History as HistoryIcon,
  Info,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenNewTransaction: () => void;
  activeBillAlertsCount: number;
  currencyCode: string;
  currencySymbol: string;
  onOpenCurrencySelector: () => void;
}

const TAB_TITLES: Record<string, { title: string; subtitle: string }> = {
  overview: { title: 'Home', subtitle: 'Financial summary and daily runway' },
  budget: { title: 'Monthly Budget', subtitle: 'Leftover calculation and category limits' },
  transactions: { title: 'Expenses & Income', subtitle: 'Transaction records and filters' },
  analytics: { title: 'Visual Analytics', subtitle: 'Spending trends and breakdown' },
  bills: { title: 'Recurring Bills', subtitle: 'Subscriptions, due dates, and reminders' },
  goals: { title: 'Savings Goals', subtitle: 'Milestones, progress, and monthly plans' },
  history: { title: 'Monthly History', subtitle: 'Month-over-month ledger and activity log' },
  about: { title: 'About & Backup', subtitle: 'Private storage and data controls' },
};

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  isDarkMode,
  onToggleDarkMode,
  onOpenNewTransaction,
  activeBillAlertsCount,
  currencyCode,
  currencySymbol,
  onOpenCurrencySelector,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Home', icon: LayoutDashboard },
    { id: 'budget', label: 'Budget', icon: Calculator },
    { id: 'transactions', label: 'Expenses', icon: Receipt },
    { id: 'analytics', label: 'Charts', icon: PieChart },
    {
      id: 'bills',
      label: 'Bills',
      icon: CalendarClock,
      badge: activeBillAlertsCount > 0 ? activeBillAlertsCount : undefined,
    },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'about', label: 'About', icon: Info },
  ];

  const currentInfo = TAB_TITLES[currentTab] || {
    title: 'Dashboard',
    subtitle: 'Personal Money Tracker',
  };

  const handleMobileNav = (tabId: string) => {
    onTabChange(tabId);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Trigger + Breadcrumb Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Mobile Brand Mark */}
            <div
              onClick={() => onTabChange('overview')}
              className="lg:hidden flex items-center gap-2 cursor-pointer shrink-0"
            >
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                <Wallet className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                AuraFinance
              </span>
            </div>

            {/* Desktop Breadcrumbs Context */}
            <div className="hidden lg:flex flex-col min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                <span>Workspace</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {currentInfo.title}
                </span>
              </div>
              <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {currentInfo.subtitle}
              </h1>
            </div>
          </div>

          {/* Right: Currency Converter Pill, Theme Toggle, Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Currency Switcher Pill */}
            <button
              onClick={onOpenCurrencySelector}
              aria-label="Convert currency between INR and USD"
              title={`Active: ${currencyCode} (${currencySymbol}) — Click to convert`}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors shrink-0 text-xs font-semibold shadow-2xs"
            >
              <span
                className={
                  currencyCode === 'INR'
                    ? 'font-bold text-indigo-600 dark:text-indigo-400 font-mono'
                    : 'text-slate-400 font-mono'
                }
              >
                ₹
              </span>
              <ArrowRightLeft className="w-3 h-3 text-slate-400 shrink-0" />
              <span
                className={
                  currencyCode === 'USD'
                    ? 'font-bold text-indigo-600 dark:text-indigo-400 font-mono'
                    : 'text-slate-400 font-mono'
                }
              >
                $
              </span>
              <span className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400 hidden sm:inline ml-0.5">
                {currencyCode}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 shadow-2xs"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Add Transaction Button */}
            <button
              onClick={onOpenNewTransaction}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-500/20 transition-all hover:shadow-sm whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Add Entry</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-72 max-w-[80vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            {/* Drawer Header */}
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  AuraFinance
                </span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav Items */}
            <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleMobileNav(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                onClick={() => {
                  onOpenCurrencySelector();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <span>Currency: {currencySymbol} {currencyCode}</span>
                <span className="text-indigo-600 dark:text-indigo-400 text-[11px]">Convert</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Navigation Strip */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'overview', label: 'Home', icon: LayoutDashboard },
          { id: 'budget', label: 'Budget', icon: Calculator },
          { id: 'transactions', label: 'Expenses', icon: Receipt },
          {
            id: 'bills',
            label: 'Bills',
            icon: CalendarClock,
            badge: activeBillAlertsCount > 0 ? activeBillAlertsCount : undefined,
          },
          { id: 'about', label: 'More', icon: Info },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg text-[10px] font-semibold transition-colors relative ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
