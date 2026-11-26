import { AppFinanceData } from '../types/finance';
import { EMPTY_FINANCE_DATA, DEFAULT_CATEGORY_BUDGETS } from '../data/seedData';

const LOCAL_STORAGE_KEY = 'aurafinance_local_v2';
const LEGACY_STORAGE_KEYS = ['aurafinance_data_v1', 'aurafinance_sync_key'];

export function loadLocalFinanceData(): AppFinanceData {
  try {
    // Clean up old cloud-sync/example storage keys if present
    LEGACY_STORAGE_KEYS.forEach((key) => {
      if (localStorage.getItem(key) !== null) {
        localStorage.removeItem(key);
      }
    });

    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profile && Array.isArray(parsed.transactions)) {
        return {
          ...EMPTY_FINANCE_DATA,
          ...parsed,
          profile: {
            ...EMPTY_FINANCE_DATA.profile,
            ...parsed.profile,
            currency: parsed.profile.currency === 'USD' ? 'USD' : 'INR',
            currencySymbol: parsed.profile.currency === 'USD' ? '$' : '₹',
            categoryBudgets:
              Array.isArray(parsed.profile.categoryBudgets) && parsed.profile.categoryBudgets.length > 0
                ? parsed.profile.categoryBudgets
                : DEFAULT_CATEGORY_BUDGETS,
          },
          recurringBills: Array.isArray(parsed.recurringBills) ? parsed.recurringBills : [],
          savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : [],
          history: Array.isArray(parsed.history) ? parsed.history : [],
        };
      }
    }
  } catch (error) {
    console.error('Failed to read local saved data:', error);
  }

  return {
    ...EMPTY_FINANCE_DATA,
    updatedAt: new Date().toISOString(),
  };
}

export function saveLocalFinanceData(data: AppFinanceData) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data locally:', error);
  }
}

export function resetLocalFinanceData(): AppFinanceData {
  const fresh: AppFinanceData = {
    ...EMPTY_FINANCE_DATA,
    updatedAt: new Date().toISOString(),
  };
  saveLocalFinanceData(fresh);
  return fresh;
}
