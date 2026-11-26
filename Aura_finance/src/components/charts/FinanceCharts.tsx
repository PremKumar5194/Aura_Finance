import React, { useState } from 'react';
import { CategoryBreakdownItem } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';

interface DonutChartProps {
  items: CategoryBreakdownItem[];
  currencySymbol?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Housing & Rent': '#6366F1',
  'Groceries': '#10B981',
  'Utilities': '#06B6D4',
  'Transportation': '#F59E0B',
  'Healthcare & Fitness': '#EC4899',
  'Dining & Takeout': '#F97316',
  'Entertainment': '#8B5CF6',
  'Shopping & Goods': '#14B8A6',
  'Subscriptions': '#3B82F6',
  'Personal Care': '#A855F7',
  'Travel': '#0EA5E9',
  'Miscellaneous': '#64748B',
};

export const DonutExpenseChart: React.FC<DonutChartProps> = ({
  items,
  currencySymbol = '₹',
}) => {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const total = items.reduce((sum, item) => sum + item.amount, 0);

  if (total <= 0 || items.length === 0) {
    return (
      <div className="h-56 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 text-xs px-4">
        <p className="font-medium text-slate-600 dark:text-slate-300">No spending added yet</p>
        <p className="mt-1">Add your first expense to see your category chart here.</p>
      </div>
    );
  }

  const radius = 70;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  const slices = items.map((item) => {
    const fraction = item.amount / total;
    const strokeDasharray = `${fraction * circumference} ${circumference}`;
    const strokeDashoffset = -accumulatedPercent * circumference;
    accumulatedPercent += fraction;

    const color = CATEGORY_COLORS[item.category] || '#94A3B8';
    const isHovered = hoveredCategory === item.category;

    return {
      category: item.category,
      amount: item.amount,
      percentage: item.percentage,
      strokeDasharray,
      strokeDashoffset,
      color,
      isHovered,
    };
  });

  const activeItem = hoveredCategory
    ? items.find((i) => i.category === hoveredCategory)
    : null;

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <div className="relative w-48 h-48 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90 transform">
          {slices.map((slice) => (
            <circle
              key={slice.category}
              cx="100"
              cy="100"
              r={radius}
              fill="transparent"
              stroke={slice.color}
              strokeWidth={slice.isHovered ? strokeWidth + 4 : strokeWidth}
              strokeDasharray={slice.strokeDasharray}
              strokeDashoffset={slice.strokeDashoffset}
              strokeLinecap="butt"
              className="transition-all duration-200 cursor-pointer"
              onMouseEnter={() => setHoveredCategory(slice.category)}
              onMouseLeave={() => setHoveredCategory(null)}
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
            {activeItem ? activeItem.category : 'Total Spent'}
          </span>
          <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(activeItem ? activeItem.amount : total, currencySymbol, false)}
          </span>
          <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
            {activeItem ? `${activeItem.percentage.toFixed(1)}%` : `${items.length} categories`}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2 max-h-56 overflow-y-auto pr-1">
        {items.slice(0, 6).map((item) => {
          const color = CATEGORY_COLORS[item.category] || '#94A3B8';
          const isHovered = hoveredCategory === item.category;

          return (
            <div
              key={item.category}
              onMouseEnter={() => setHoveredCategory(item.category)}
              onMouseLeave={() => setHoveredCategory(null)}
              className={`flex items-center justify-between py-1 px-2 rounded-lg text-xs cursor-pointer transition-colors ${
                isHovered
                  ? 'bg-slate-100 dark:bg-slate-800'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                  {item.category}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  {item.percentage.toFixed(1)}%
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(item.amount, currencySymbol, false)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface TrendBarProps {
  monthLabels: string[];
  incomes: number[];
  expenses: number[];
  currencySymbol?: string;
}

export const MonthlyTrajectoryChart: React.FC<TrendBarProps> = ({
  monthLabels,
  incomes,
  expenses,
  currencySymbol = '₹',
}) => {
  if (monthLabels.length === 0) {
    return (
      <div className="h-56 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 text-xs px-4">
        <p className="font-medium text-slate-600 dark:text-slate-300">No monthly data yet</p>
        <p className="mt-1">Add income or expenses to compare your monthly totals.</p>
      </div>
    );
  }

  const maxVal = Math.max(...incomes, ...expenses, 100) * 1.15;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-emerald-500" />
            <span>Money In</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-indigo-500" />
            <span>Money Out</span>
          </div>
        </div>
        <span className="font-mono text-[11px]">Monthly Comparison</span>
      </div>

      <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-200 dark:border-slate-800">
        {monthLabels.map((month, idx) => {
          const inc = incomes[idx] || 0;
          const exp = expenses[idx] || 0;
          const incHeight = inc > 0 ? Math.min(100, Math.max(4, (inc / maxVal) * 100)) : 2;
          const expHeight = exp > 0 ? Math.min(100, Math.max(4, (exp / maxVal) * 100)) : 2;
          const net = inc - exp;

          return (
            <div
              key={month}
              className="flex-1 flex flex-col items-center h-full justify-end group relative"
            >
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 z-20 pointer-events-none bg-slate-900 text-white text-[10px] rounded px-2 py-1 shadow-lg whitespace-nowrap font-mono tabular-nums">
                <div>In: {formatCurrency(inc, currencySymbol, false)}</div>
                <div>Out: {formatCurrency(exp, currencySymbol, false)}</div>
                <div className={net >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  Left: {formatCurrency(net, currencySymbol, false)}
                </div>
              </div>

              <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                <div
                  style={{ height: `${incHeight}%` }}
                  className="w-1/2 max-w-[22px] bg-emerald-500/85 hover:bg-emerald-500 rounded-t-sm transition-all"
                />
                <div
                  style={{ height: `${expHeight}%` }}
                  className="w-1/2 max-w-[22px] bg-indigo-500/85 hover:bg-indigo-500 rounded-t-sm transition-all"
                />
              </div>

              <span className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[56px]">
                {month}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
