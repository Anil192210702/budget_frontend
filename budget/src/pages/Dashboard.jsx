import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  PiggyBank,
  Wallet,
  Receipt,
  Award,
  Plus,
  ArrowRight,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import { useNotification } from '../context/NotificationContext';
import {
  CATEGORY_META,
  MONTH_NAMES,
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateTotalExpenses,
  filterExpensesByMonthYear,
} from '../utils/calculations';
import { formatCurrency } from '../utils/formatCurrency';
import SummaryCard from '../components/SummaryCard';
import SpendingChart from '../components/SpendingChart';
import CategoryChart from '../components/CategoryChart';
import ExpenseTable from '../components/ExpenseTable';
import ExpenseForm from '../components/ExpenseForm';
import ConfirmationModal from '../components/ConfirmationModal';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    expenses,
    dashboardData,
    isLoading,
    fetchDashboardData,
    getMonthlyBudget,
    updateExpense,
    deleteExpense,
  } = useExpenses();
  const { showNotification } = useNotification();

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);

  useEffect(() => {
    fetchDashboardData(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear, fetchDashboardData]);

  const yearOptions = useMemo(() => {
    const currentY = new Date().getFullYear();
    const years = new Set([currentY - 1, currentY, currentY + 1]);
    expenses.forEach((exp) => {
      if (exp.date) {
        const y = Number(exp.date.split('-')[0]);
        if (!Number.isNaN(y)) years.add(y);
      }
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [expenses]);

  const monthlyExpenses = useMemo(
    () => filterExpensesByMonthYear(expenses, selectedMonth, selectedYear),
    [expenses, selectedMonth, selectedYear]
  );

  const activeDashboard =
    dashboardData &&
    dashboardData.month === selectedMonth + 1 &&
    dashboardData.year === selectedYear
      ? dashboardData
      : null;

  const totalSpent = activeDashboard
    ? Number(activeDashboard.total_spending)
    : calculateTotalExpenses(monthlyExpenses);

  const monthlyBudget = activeDashboard
    ? Number(activeDashboard.total_monthly_budget)
    : getMonthlyBudget(selectedMonth, selectedYear);

  const remainingBalance = activeDashboard
    ? Number(activeDashboard.remaining_balance)
    : monthlyBudget - totalSpent;

  const totalTransactionCount = activeDashboard
    ? Number(activeDashboard.total_expenses)
    : monthlyExpenses.length;

  const { breakdown, highestCategory } = useMemo(() => {
    if (activeDashboard?.category_spending) {
      const catEntries = Object.entries(activeDashboard.category_spending)
        .map(([name, val]) => {
          const num = Number(val) || 0;
          return {
            name,
            value: num,
            color: CATEGORY_META[name]?.color || '#64748B',
            percentage:
              totalSpent > 0 ? Math.round((num / totalSpent) * 1000) / 10 : 0,
          };
        })
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value);
      const topName = activeDashboard.highest_spending_category;
      const topCat = topName
        ? catEntries.find((c) => c.name === topName) || null
        : null;
      return { breakdown: catEntries, highestCategory: topCat };
    }
    return calculateCategoryBreakdown(monthlyExpenses);
  }, [activeDashboard, monthlyExpenses, totalSpent]);

  const monthlySeries = useMemo(
    () => calculateMonthlySeries(expenses, selectedYear),
    [expenses, selectedYear]
  );

  const recentTransactions = useMemo(() => {
    if (activeDashboard?.recent_expenses) {
      return activeDashboard.recent_expenses.map((exp) => ({
        ...exp,
        amount: Number(exp.amount),
      }));
    }
    return [...monthlyExpenses]
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      })
      .slice(0, 5);
  }, [activeDashboard, monthlyExpenses]);

  const handleSaveEdit = async (updatedData) => {
    if (!editingExpense) return;
    const result = await updateExpense(editingExpense.id, updatedData);
    if (!result.success) {
      showNotification(result.error || 'Failed to update expense.', 'error');
      return;
    }
    setEditingExpense(null);
    showNotification('Expense updated successfully.', 'success');
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense) return;
    const result = await deleteExpense(deletingExpense.id);
    if (!result.success) {
      showNotification(result.error || 'Failed to delete expense.', 'error');
      return;
    }
    setDeletingExpense(null);
    showNotification('Expense deleted successfully.', 'success');
  };

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">
            Welcome back, {user?.fullName || 'Student'}
          </h2>
          <p className="page-subheading">
            Here&apos;s an overview of your financial activities.
          </p>
        </div>

        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '140px' }}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            aria-label="Select Month"
          >
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '100px' }}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label="Select Year"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/add-expense')}
          >
            <Plus size={17} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <SummaryCard
          label="Total Expenses"
          value={formatCurrency(totalSpent)}
          description={`Spent in ${MONTH_NAMES[selectedMonth]} ${selectedYear}`}
          icon={IndianRupee}
          variant="blue"
        />

        <SummaryCard
          label="Monthly Budget"
          value={formatCurrency(monthlyBudget)}
          description="Allocated spending limit"
          icon={PiggyBank}
          variant="orange"
        />

        <SummaryCard
          label="Remaining Balance"
          value={formatCurrency(remainingBalance)}
          description={
            remainingBalance >= 0
              ? 'Available budget left'
              : 'Exceeded monthly budget'
          }
          icon={Wallet}
          variant={remainingBalance >= 0 ? 'green' : 'red'}
          valueClassName={remainingBalance >= 0 ? 'text-success' : 'text-danger'}
        />

        <SummaryCard
          label="Total Transactions"
          value={totalTransactionCount}
          description="Expenses recorded this month"
          icon={Receipt}
          variant="blue"
        />
      </div>

      {activeDashboard?.budget_exceeded && (
        <div className="budget-status-banner red" style={{ marginBottom: '20px' }}>
          Your monthly budget has been exceeded by{' '}
          <strong>{formatCurrency(activeDashboard.budget_exceeded_amount)}</strong>.
        </div>
      )}

      {/* Highest Spending Category */}
      {highestCategory ? (
        <div className="highlight-banner">
          <div className="highlight-banner-left">
            <div className="highlight-banner-icon">
              <Award size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Highest Spending Category ({MONTH_NAMES[selectedMonth]})
              </div>
              <div style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                {highestCategory.name} &mdash; {formatCurrency(highestCategory.value)} (
                {highestCategory.percentage}% of total)
              </div>
            </div>
          </div>

          <Link
            to="/analytics"
            state={{ month: String(selectedMonth), year: selectedYear }}
            className="btn btn-secondary btn-sm"
          >
            <span>View Analytics</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : null}

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Spending Overview ({selectedYear})</h3>
              <p className="card-subtitle">
                Monthly expense comparison across {selectedYear}
              </p>
            </div>
          </div>
          <SpendingChart data={monthlySeries} type="bar" />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Category-Wise Spending</h3>
              <p className="card-subtitle">
                {MONTH_NAMES[selectedMonth]} {selectedYear} breakdown
              </p>
            </div>
          </div>
          <CategoryChart breakdown={breakdown} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Transactions</h3>
            <p className="card-subtitle">
              Latest 5 expenses recorded in {MONTH_NAMES[selectedMonth]} {selectedYear}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/expenses')}
          >
            <span>View All</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {recentTransactions.length > 0 ? (
          <ExpenseTable
            expenses={recentTransactions}
            onEdit={(exp) => setEditingExpense(exp)}
            onDelete={(exp) => setDeletingExpense(exp)}
            showDescription={false}
          />
        ) : (
          <EmptyState
            title={`No expenses in ${MONTH_NAMES[selectedMonth]} ${selectedYear}`}
            description="Record your daily spending to see transactions, charts, and budget progress here."
            actionLabel="Add Your First Expense"
            onAction={() => navigate('/add-expense')}
          />
        )}
      </div>

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-header">
              <h3 className="modal-title">Edit Expense</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingExpense(null)}
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <ExpenseForm
                initialValues={editingExpense}
                onSubmit={handleSaveEdit}
                onCancel={() => setEditingExpense(null)}
                submitLabel="Update Expense"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(deletingExpense)}
        title="Delete Expense"
        message={`Are you sure you want to delete "${deletingExpense?.title}" (${formatCurrency(
          deletingExpense?.amount || 0
        )})?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingExpense(null)}
      />
    </div>
  );
}
