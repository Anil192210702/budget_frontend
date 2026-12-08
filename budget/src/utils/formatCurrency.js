const CURRENCY_CONFIG = {
  INR: { symbol: '₹', locale: 'en-IN' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'en-IE' },
  GBP: { symbol: '£', locale: 'en-GB' },
};

export function getStoredCurrency() {
  try {
    const raw = localStorage.getItem('expense_tracker_prefs');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.currency && CURRENCY_CONFIG[parsed.currency]) {
        return parsed.currency;
      }
    }
  } catch {
    // ignore storage errors
  }
  return 'INR';
}

export function getCurrencySymbol(currencyCode) {
  const code = currencyCode || getStoredCurrency();
  return (CURRENCY_CONFIG[code] || CURRENCY_CONFIG.INR).symbol;
}

/**
 * Formats a numeric value using the selected currency (defaults to stored preference / INR ₹)
 * with proper negative sign placement. Example: 5000 -> "₹5,000", -1000 -> "-₹1,000"
 */
export function formatCurrency(amount, showDecimals = false, currencyCode) {
  const code = currencyCode || getStoredCurrency();
  const { symbol, locale } = CURRENCY_CONFIG[code] || CURRENCY_CONFIG.INR;

  const num = Number(amount);
  if (Number.isNaN(num)) return `${symbol}0`;

  const isNegative = num < 0;
  const absValue = Math.abs(num);

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: showDecimals ? 2 : absValue % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(absValue);

  return `${isNegative ? '-' : ''}${symbol}${formatted}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) according to the user's preferred format.
 */
export function formatDate(dateString, format = 'DD MMM YYYY') {
  if (!dateString) return '—';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;

  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const dateObj = new Date(year, month, day);

  if (Number.isNaN(dateObj.getTime())) return dateString;

  const dd = String(day).padStart(2, '0');
  const mm = String(month + 1).padStart(2, '0');
  const yyyy = String(year);

  if (format === 'DD/MM/YYYY') return `${dd}/${mm}/${yyyy}`;
  if (format === 'MM/DD/YYYY') return `${mm}/${dd}/${yyyy}`;
  if (format === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`;

  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
