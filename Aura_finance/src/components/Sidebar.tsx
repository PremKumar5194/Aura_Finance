import React from 'react';
import {
  LayoutDashboard,
  Calculator,
  Receipt,
  PieChart,
  CalendarClock,
  Target,
  History as HistoryIcon,
  Info,
  Wallet,
  ArrowRightLeft,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  activeBillAlertsCount: number;
  currencyCode: string;
  currencySymbol: string;
  onOpenCurrencySelector: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenNewTransaction: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  activeBillAlertsCount,
  currencyCode,
  currencySymbol,
  onOpenCurrencySelector,
  isDarkMode,
  onToggleDarkMode,
  onOpenNewTransaction,
}) => {
  const navSections = [
    {
      title: 'Overview',
      items: [
        { id: 'overview', label: 'Home', icon: LayoutDashboard },
        { id: 'budget', label: 'Budget', icon: Calculator },
        { id: 'transactions', label: 'Expenses', icon: Receipt },
        { id: 'analytics', label: 'Charts', icon: PieChart },
      ],
    },
    {
      title: 'Planning',
      items: [
        {
          id: 'bills',
          label: 'Bills',
          icon: CalendarClock,
          badge: activeBillAlertsCount > 0 ? activeBillAlertsCount : undefined,
        },
        { id: 'goals', label: 'Goals', icon: Target },
        { id: 'history', label: 'History', icon: HistoryIcon },
      ],
    },
    {
      title: 'System',
      items: [{ id: 'about', label: 'About & Backup', icon: Info }],
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md z-30 select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80">
        <button
          onClick={() => onTabChange('overview')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-105">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              AuraFinance
            </div>
            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 leading-tight">
              Money Tracker
            </div>
          </div>
        </button>
      </div>

      {/* Primary Action Button */}
      <div className="p-4 pb-2">
        <button
          onClick={onOpenNewTransaction}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 transition-all hover:shadow-md"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Nav List */}
      <div className="flex-1 px-3 py-2 space-y-5 overflow-y-auto">
        {navSections.map((sec) => (
          <div key={sec.title} className="space-y-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {sec.title}
            </div>
            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive
                            ? 'text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-400 dark:text-slate-500'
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
          </div>
        ))}
      </div>

      {/* Sidebar Footer Controls */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
        {/* Currency Switcher Card */}
        <button
          onClick={onOpenCurrencySelector}
          title="Click to convert between INR and USD"
          className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
        >
          <div className="flex items-center gap-2">
            <span className="text-base select-none">
              {currencyCode === 'USD' ? '🇺🇸' : '🇮🇳'}
            </span>
            <div>
              <div className="text-[11px] font-bold text-slate-900 dark:text-white font-mono leading-none">
                {currencySymbol} {currencyCode}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mt-0.5">
                {currencyCode === 'USD' ? 'US Dollar' : 'Indian Rupee'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-lg">
            <ArrowRightLeft className="w-3 h-3" />
            <span>Switch</span>
          </div>
        </button>

        {/* Theme Toggle */}
        <div className="flex items-center justify-between px-2 pt-1 text-xs">
          <span className="text-slate-400 dark:text-slate-500 text-[11px]">Theme</span>
          <button
            onClick={onToggleDarkMode}
            aria-label="Toggle dark mode"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
          >
            {isDarkMode ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-700" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
