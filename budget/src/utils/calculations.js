import { EXPENSE_CATEGORIES } from './validation.js';
import { formatCurrency } from './formatCurrency.js';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const CATEGORY_META = {
  Food: { color: '#2563EB', bgColor: '#EFF6FF' },
  Travel: { color: '#0EA5E9', bgColor: '#E0F2FE' },
  Shopping: { color: '#8B5CF6', bgColor: '#F3E8FF' },
  Bills: { color: '#F59E0B', bgColor: '#FEF3C7' },
  Entertainment: { color: '#EC4899', bgColor: '#FCE7F3' },
  Others: { color: '#64748B', bgColor: '#F1F5F9' },
};

/**
 * Returns expenses matching the given 0-indexed month and full year.
 */
export function filterExpensesByMonthYear(expenses, month, year) {
  return expenses.filter((exp) => {
    if (!exp.date) return false;
    const [y, m] = exp.date.split('-').map(Number);
    return y === Number(year) && m - 1 === Number(month);
  });
}

function toMinorUnits(value) {
  return Math.round(Number(value || 0) * 100);
}

function fromMinorUnits(minor) {
  return Math.round(minor) / 100;
}

export function calculateTotalExpenses(expenses) {
  const totalMinor = expenses.reduce(
    (sum, exp) => sum + toMinorUnits(exp.amount),
    0
  );
  return fromMinorUnits(totalMinor);
}

export function calculateCategoryBreakdown(expenses) {
  const totalsMinor = {};
  EXPENSE_CATEGORIES.forEach((cat) => {
    totalsMinor[cat] = 0;
  });

  expenses.forEach((exp) => {
    const cat = EXPENSE_CATEGORIES.includes(exp.category) ? exp.category : 'Others';
    totalsMinor[cat] += toMinorUnits(exp.amount);
  });

  const grandTotalMinor = Object.values(totalsMinor).reduce((a, b) => a + b, 0);
  const grandTotal = fromMinorUnits(grandTotalMinor);

  const breakdown = EXPENSE_CATEGORIES.map((cat) => {
    const valueMinor = totalsMinor[cat];
    const value = fromMinorUnits(valueMinor);
    const percentage =
      grandTotalMinor > 0
        ? Math.round((valueMinor / grandTotalMinor) * 1000) / 10
        : 0;
    const meta = CATEGORY_META[cat] || CATEGORY_META.Others;
    return {
      name: cat,
      value,
      percentage,
      color: meta.color,
      bgColor: meta.bgColor,
    };
  })
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const highestCategory = breakdown.length > 0 ? breakdown[0] : null;
  const lowestCategory = breakdown.length > 0 ? breakdown[breakdown.length - 1] : null;

  return {
    breakdown,
    grandTotal,
    highestCategory,
    lowestCategory,
  };
}

export function calculateMonthlySeries(expenses, year) {
  const totals = Array(12).fill(0);

  expenses.forEach((exp) => {
    if (!exp.date) return;
    const [y, m] = exp.date.split('-').map(Number);
    if (y === Number(year) && m >= 1 && m <= 12) {
      totals[m - 1] += Number(exp.amount || 0);
    }
  });

  return SHORT_MONTH_NAMES.map((label, idx) => ({
    month: label,
    fullMonth: MONTH_NAMES[idx],
    monthIndex: idx,
    total: Math.round(totals[idx] * 100) / 100,
  }));
}

export function getBudgetStatus(budgetAmount, totalSpent) {
  const budgetMinor = toMinorUnits(budgetAmount);
  const spentMinor = toMinorUnits(totalSpent);
  const budget = fromMinorUnits(budgetMinor);
  const spent = fromMinorUnits(spentMinor);
  const remaining = fromMinorUnits(budgetMinor - spentMinor);

  if (budgetMinor <= 0) {
    return {
      budget: 0,
      spent,
      remaining: fromMinorUnits(-spentMinor),
      percentageUsed: 0,
      status: 'orange',
      message: 'No monthly budget set for this period.',
      detailMessage: 'Set a monthly budget to track your spending limit.',
    };
  }

  const percentageUsed = Math.round((spentMinor / budgetMinor) * 1000) / 10;

  if (spentMinor > budgetMinor) {
    const excess = fromMinorUnits(spentMinor - budgetMinor);
    return {
      budget,
      spent,
      remaining,
      percentageUsed,
      status: 'red',
      message: 'You have exceeded your monthly budget.',
      detailMessage: `Your spending is ${formatCurrency(excess)} above your budget.`,
    };
  }

  if (spentMinor >= budgetMinor * 0.8) {
    return {
      budget,
      spent,
      remaining,
      percentageUsed,
      status: 'orange',
      message: "You're close to your monthly budget.",
      detailMessage: `${formatCurrency(remaining)} remaining for this month.`,
    };
  }

  return {
    budget,
    spent,
    remaining,
    percentageUsed,
    status: 'green',
    message: "You're within your budget.",
    detailMessage: `${formatCurrency(remaining)} remaining for this month.`,
  };
}
