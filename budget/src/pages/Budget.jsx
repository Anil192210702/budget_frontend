import { useEffect, useMemo, useState } from 'react';
import { PiggyBank, IndianRupee, Wallet, Percent } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import { useNotification } from '../context/NotificationContext';
import {
  MONTH_NAMES,
  calculateTotalExpenses,
  filterExpensesByMonthYear,
  getBudgetStatus,
} from '../utils/calculations';
import { formatCurrency } from '../utils/formatCurrency';
import { validateBudgetAmount } from '../utils/validation';
import SummaryCard from '../components/SummaryCard';
import BudgetProgress from '../components/BudgetProgress';

export default function Budget() {
  const { updatePreferences } = useAuth();
  const {
    expenses,
    getMonthlyBudget,
    hasExplicitBudget,
    fetchBudgetForMonth,
    setMonthlyBudget,
    setAllMonthsBudget,
  } = useExpenses();
  const { showNotification } = useNotification();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [applyToAllMonths, setApplyToAllMonths] = useState(false);

  const currentBudget = getMonthlyBudget(selectedMonth, selectedYear);
  const isExplicit = hasExplicitBudget(selectedMonth, selectedYear);

  const [budgetInput, setBudgetInput] = useState(
    currentBudget > 0 ? String(currentBudget) : ''
  );
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBudgetForMonth(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear, fetchBudgetForMonth]);

  useEffect(() => {
    const nextBudget = getMonthlyBudget(selectedMonth, selectedYear);
    setBudgetInput(nextBudget > 0 ? String(nextBudget) : '');
    setError('');
  }, [selectedMonth, selectedYear, getMonthlyBudget]);

  const yearOptions = useMemo(() => {
    const currentY = new Date().getFullYear();
    return [currentY - 1, currentY, currentY + 1, currentY + 2];
  }, []);

  const monthlyExpenses = useMemo(
    () => filterExpensesByMonthYear(expenses, selectedMonth, selectedYear),
    [expenses, selectedMonth, selectedYear]
  );

  const totalSpent = useMemo(
    () => calculateTotalExpenses(monthlyExpenses),
    [monthlyExpenses]
  );

  const budgetStatus = useMemo(
    () => getBudgetStatus(currentBudget, totalSpent),
    [currentBudget, totalSpent]
  );

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const validationErr = validateBudgetAmount(budgetInput);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    const amount = Number(budgetInput);
    if (applyToAllMonths) {
      const result = await setAllMonthsBudget(selectedYear, amount);
      if (!result.success) {
        showNotification(result.error || 'Failed to update budgets.', 'error');
        return;
      }
      updatePreferences({ defaultMonthlyBudget: amount });
      showNotification(
        `Budget of ${formatCurrency(amount)} applied to all months in ${selectedYear}.`,
        'success'
      );
    } else {
      const result = await setMonthlyBudget(selectedMonth, selectedYear, amount);
      if (!result.success) {
        showNotification(result.error || 'Failed to save budget.', 'error');
        return;
      }
      showNotification(
        `Budget for ${MONTH_NAMES[selectedMonth]} ${selectedYear} saved.`,
        'success'
      );
    }
    setError('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Monthly Budget</h2>
          <p className="page-subheading">
            Plan your spending and stay within your budget.
          </p>
        </div>
      </div>

      {/* Budget Summary Cards */}
      <div className="summary-grid">
        <SummaryCard
          label="Total Monthly Budget"
          value={formatCurrency(budgetStatus.budget)}
          description={`${MONTH_NAMES[selectedMonth]} ${selectedYear}`}
          icon={PiggyBank}
          variant="blue"
        />
        <SummaryCard
          label="Total Amount Spent"
          value={formatCurrency(budgetStatus.spent)}
          description={`${monthlyExpenses.length} transactions recorded`}
          icon={IndianRupee}
          variant="orange"
        />
        <SummaryCard
          label="Remaining Balance"
          value={formatCurrency(budgetStatus.remaining)}
          description={
            budgetStatus.remaining >= 0
              ? 'Safe spending margin'
              : 'Over monthly limit'
          }
          icon={Wallet}
          variant={budgetStatus.remaining >= 0 ? 'green' : 'red'}
          valueClassName={
            budgetStatus.remaining >= 0 ? 'text-success' : 'text-danger'
          }
        />
        <SummaryCard
          label="Percentage Used"
          value={`${budgetStatus.percentageUsed}%`}
          description="Of allocated monthly budget"
          icon={Percent}
          variant={budgetStatus.status}
        />
      </div>

      <div className="two-col-grid">
        {/* Budget Setup Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Budget Setup</h3>
              <p className="card-subtitle">
                Set a budget for a specific month or apply it across the entire year.
              </p>
            </div>
          </div>

          <form className="auth-form" onSubmit={handleSaveBudget} noValidate>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.875rem',
              }}
            >
              <div className="form-group">
                <label className="form-label" htmlFor="budget-month">
                  Select Month
                </label>
                <select
                  id="budget-month"
                  className="form-select"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="budget-year">
                  Select Year
                </label>
                <select
                  id="budget-year"
                  className="form-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="budget-amount">
                Monthly Budget (₹)
              </label>
              <input
                id="budget-amount"
                type="number"
                min="1"
                step="1"
                className={`form-input ${error ? 'error' : ''}`}
                placeholder="e.g., 5000"
                value={budgetInput}
                onChange={(e) => {
                  setBudgetInput(e.target.value);
                  if (error) setError('');
                }}
              />
              {error && <span className="form-error">{error}</span>}
            </div>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={applyToAllMonths}
                onChange={(e) => setApplyToAllMonths(e.target.checked)}
              />
              <span>
                Apply this budget to all months in {selectedYear} (and set as default)
              </span>
            </label>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                {isExplicit ? 'Update Budget' : 'Save Budget'}
              </button>
            </div>
          </form>
        </div>

        {/* Budget Progress & Status */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                Budget Health &mdash; {MONTH_NAMES[selectedMonth]} {selectedYear}
              </h3>
              <p className="card-subtitle">
                Real-time tracking against your recorded expenses
              </p>
            </div>
          </div>

          <BudgetProgress budgetStatus={budgetStatus} />
        </div>
      </div>
    </div>
  );
}
