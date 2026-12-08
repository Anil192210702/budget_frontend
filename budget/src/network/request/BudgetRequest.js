export function createBudgetRequest({ amount, month, year }) {
  return {
    amount: Number(amount).toFixed(2),
    month: Number(month),
    year: Number(year),
  };
}
