import { AppFinanceData } from '../types/finance';

export type ActiveCurrency = 'INR' | 'USD';

export interface CurrencyInfo {
  code: ActiveCurrency;
  symbol: '₹' | '$';
  name: string;
  flag: string;
  country: string;
  subtext: string;
}

export const SUPPORTED_CURRENCIES: Record<ActiveCurrency, CurrencyInfo> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    name: 'Indian Rupee',
    flag: '🇮🇳',
    country: 'India',
    subtext: 'Lakhs & Crores (en-IN)',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    flag: '🇺🇸',
    country: 'United States',
    subtext: 'Millions & Billions (en-US)',
  },
};

// Benchmark reference exchange rate: 1 USD = 85.00 INR
export const DEFAULT_USD_TO_INR_RATE = 85.0;

export function convertAmount(
  amount: number,
  from: ActiveCurrency,
  to: ActiveCurrency,
  rate = DEFAULT_USD_TO_INR_RATE
): number {
  if (from === to || !amount) return amount;
  const safeRate = rate > 0 ? rate : DEFAULT_USD_TO_INR_RATE;

  if (from === 'USD' && to === 'INR') {
    // 1 USD = rate INR
    return Math.round(amount * safeRate * 100) / 100;
  }

  if (from === 'INR' && to === 'USD') {
    // rate INR = 1 USD
    return Math.round((amount / safeRate) * 100) / 100;
  }

  return amount;
}

export function convertFinanceData(
  data: AppFinanceData,
  targetCurrency: ActiveCurrency,
  rate = DEFAULT_USD_TO_INR_RATE
): AppFinanceData {
  const currentCurrency = (data.profile.currency === 'USD' ? 'USD' : 'INR') as ActiveCurrency;
  if (currentCurrency === targetCurrency) return data;

  const targetSymbol = SUPPORTED_CURRENCIES[targetCurrency].symbol;

  return {
    ...data,
    profile: {
      ...data.profile,
      currency: targetCurrency,
      currencySymbol: targetSymbol,
      monthlyEstimatedIncome: convertAmount(
        data.profile.monthlyEstimatedIncome,
        currentCurrency,
        targetCurrency,
        rate
      ),
      categoryBudgets: (data.profile.categoryBudgets || []).map((b) => ({
        ...b,
        monthlyLimit: convertAmount(b.monthlyLimit, currentCurrency, targetCurrency, rate),
      })),
    },
    transactions: (data.transactions || []).map((t) => ({
      ...t,
      amount: convertAmount(t.amount, currentCurrency, targetCurrency, rate),
    })),
    recurringBills: (data.recurringBills || []).map((b) => ({
      ...b,
      amount: convertAmount(b.amount, currentCurrency, targetCurrency, rate),
    })),
    savingsGoals: (data.savingsGoals || []).map((g) => ({
      ...g,
      targetAmount: convertAmount(g.targetAmount, currentCurrency, targetCurrency, rate),
      currentAmount: convertAmount(g.currentAmount, currentCurrency, targetCurrency, rate),
      monthlyContributionCommitment: convertAmount(
        g.monthlyContributionCommitment,
        currentCurrency,
        targetCurrency,
        rate
      ),
    })),
    history: (data.history || []).map((h) => ({
      ...h,
      amount:
        h.amount !== undefined
          ? convertAmount(h.amount, currentCurrency, targetCurrency, rate)
          : undefined,
    })),
    updatedAt: new Date().toISOString(),
  };
}
