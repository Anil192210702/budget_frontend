export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Others',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (!email || !email.trim()) {
    return 'Email address is required.';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePassword(password, { checkStrength = false } = {}) {
  if (!password) {
    return 'Password is required.';
  }
  if (checkStrength) {
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return 'Password must include at least one letter and one number.';
    }
  }
  return '';
}

export function validateExpenseForm({ title, amount, category, date }) {
  const errors = {};

  if (!title || !title.trim()) {
    errors.title = 'Expense title is required and cannot be blank.';
  } else if (title.trim().length < 2) {
    errors.title = 'Expense title must be at least 2 characters.';
  }

  const parsedAmount = Number(amount);
  if (amount === '' || amount === null || amount === undefined) {
    errors.amount = 'Amount is required.';
  } else if (Number.isNaN(parsedAmount) || !Number.isFinite(parsedAmount)) {
    errors.amount = 'Please enter a valid numeric amount.';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  } else if (!/^\d+(\.\d{1,2})?$/.test(String(amount).trim())) {
    errors.amount = 'Amount can have at most 2 decimal places.';
  }

  if (!category || !EXPENSE_CATEGORIES.includes(category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date).trim())) {
    errors.date = 'Please enter a valid date (YYYY-MM-DD).';
  } else {
    const [year, month, day] = String(date).trim().split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    const isValidCalendarDate =
      year >= 1900 &&
      year <= 2100 &&
      utcDate.getUTCFullYear() === year &&
      utcDate.getUTCMonth() === month - 1 &&
      utcDate.getUTCDate() === day;

    if (!isValidCalendarDate) {
      errors.date = 'Please enter a valid calendar date.';
    }
  }

  return errors;
}

export function validateBudgetAmount(amount) {
  if (amount === '' || amount === null || amount === undefined) {
    return 'Monthly budget amount is required.';
  }
  const num = Number(amount);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return 'Please enter a valid numeric budget.';
  }
  if (num <= 0) {
    return 'Monthly budget must be greater than zero.';
  }
  return '';
}
