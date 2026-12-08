export function createUpdateExpenseRequest({ title, amount, category, date, description = '' }) {
  return {
    title: (title || '').trim(),
    amount: Number(amount).toFixed(2),
    category,
    date,
    description: (description || '').trim(),
  };
}
