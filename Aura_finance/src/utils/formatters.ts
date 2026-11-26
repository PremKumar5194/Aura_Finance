export function formatCurrency(amount: number, symbol = '₹', showDecimals = true): string {
  const isNegative = amount < 0;
  const abs = Math.abs(amount);

  const locale = symbol === '₹' ? 'en-IN' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(abs);

  return `${isNegative ? '-' : ''}${symbol}${formatted}`;
}

export function formatCompactCurrency(amount: number, symbol = '₹'): string {
  const abs = Math.abs(amount);

  if (symbol === '₹') {
    if (abs >= 10_000_000) {
      return `${symbol}${(abs / 10_000_000).toFixed(1)}Cr`;
    }
    if (abs >= 100_000) {
      return `${symbol}${(abs / 100_000).toFixed(1)}L`;
    }
    if (abs >= 1_000) {
      return `${symbol}${(abs / 1_000).toFixed(1)}k`;
    }
    return `${symbol}${abs.toFixed(0)}`;
  }

  if (abs >= 1_000_000_000) {
    return `${symbol}${(abs / 1_000_000_000).toFixed(1)}B`;
  }
  if (abs >= 1_000_000) {
    return `${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${symbol}${(abs / 1_000).toFixed(1)}k`;
  }
  return `${symbol}${abs.toFixed(0)}`;
}

export function formatDate(dateString: string): string {
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      return new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
    }
    return dateString;
  } catch {
    return dateString;
  }
}

export function formatMonthYear(monthStr: string): string {
  try {
    const [y, m] = monthStr.split('-');
    const date = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
    return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(date);
  } catch {
    return monthStr;
  }
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getDaysRemainingInMonth(): number {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return Math.max(1, lastDay - now.getDate() + 1);
}

export function getTodayLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
}
