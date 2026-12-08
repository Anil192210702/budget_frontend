import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, X } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { useNotification } from '../context/NotificationContext';
import { EXPENSE_CATEGORIES } from '../utils/validation';
import { formatCurrency } from '../utils/formatCurrency';
import { calculateTotalExpenses } from '../utils/calculations';
import ExpenseTable from '../components/ExpenseTable';
import ExpenseForm from '../components/ExpenseForm';
import ConfirmationModal from '../components/ConfirmationModal';
import EmptyState from '../components/EmptyState';

export default function Expenses() {
  const navigate = useNavigate();
  const {
    expenses,
    searchQuery,
    setSearchQuery,
    updateExpense,
    deleteExpense,
  } = useExpenses();
  const { showNotification } = useNotification();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('latest');
  const [draftStartDate, setDraftStartDate] = useState('');
  const [draftEndDate, setDraftEndDate] = useState('');
  const [appliedStartDate, setAppliedStartDate] = useState('');
  const [appliedEndDate, setAppliedEndDate] = useState('');

  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = expenses.filter((exp) => {
      if (q && !exp.title.toLowerCase().includes(q)) return false;
      if (categoryFilter !== 'All' && exp.category !== categoryFilter) return false;
      if (appliedStartDate && exp.date < appliedStartDate) return false;
      if (appliedEndDate && exp.date > appliedEndDate) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'oldest') {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return (a.createdAt || 0) - (b.createdAt || 0);
      }
      if (sortBy === 'highest') {
        return Number(b.amount) - Number(a.amount);
      }
      if (sortBy === 'lowest') {
        return Number(a.amount) - Number(b.amount);
      }
      // default: latest first
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [
    expenses,
    searchQuery,
    categoryFilter,
    appliedStartDate,
    appliedEndDate,
    sortBy,
  ]);

  const filteredTotal = useMemo(
    () => calculateTotalExpenses(filteredExpenses),
    [filteredExpenses]
  );

  const handleApplyDateFilter = () => {
    if (draftStartDate && draftEndDate && draftStartDate > draftEndDate) {
      showNotification('Start date cannot be after end date.', 'error');
      return;
    }
    setAppliedStartDate(draftStartDate);
    setAppliedEndDate(draftEndDate);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setSortBy('latest');
    setDraftStartDate('');
    setDraftEndDate('');
    setAppliedStartDate('');
    setAppliedEndDate('');
  };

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

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">All Expenses</h2>
          <p className="page-subheading">
            Manage and track all your daily transactions.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/add-expense')}
        >
          <Plus size={17} />
          <span>Add Expense</span>
        </button>
      </div>

      <div className="card">
        {/* Search, Category, Date & Sort Filters */}
        <div className="filter-bar">
          <div className="filter-field" style={{ minWidth: '210px', flex: 1.4 }}>
            <label className="filter-field-label" htmlFor="filter-search">
              Search Title
            </label>
            <div className="input-wrapper">
              <Search size={16} className="input-icon-left" />
              <input
                id="filter-search"
                type="search"
                className="form-input has-left-icon"
                placeholder="Search by expense title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-field">
            <label className="filter-field-label" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label className="filter-field-label" htmlFor="filter-sort">
              Sort By
            </label>
            <select
              id="filter-sort"
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="latest">Latest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          <div className="filter-field">
            <label className="filter-field-label" htmlFor="filter-start-date">
              Start Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              className="form-input"
              value={draftStartDate}
              onChange={(e) => setDraftStartDate(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label className="filter-field-label" htmlFor="filter-end-date">
              End Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              className="form-input"
              value={draftEndDate}
              onChange={(e) => setDraftEndDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleApplyDateFilter}
            >
              Apply Filter
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearFilters}
            >
              Clear Filter
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-main)',
            border: '1px solid var(--border-color)',
            marginBottom: '1.125rem',
            fontSize: '0.875rem',
          }}
        >
          <span>
            Showing <strong>{filteredExpenses.length}</strong>{' '}
            {filteredExpenses.length === 1 ? 'expense' : 'expenses'}
          </span>
          <span>
            Filtered Total: <strong>{formatCurrency(filteredTotal)}</strong>
          </span>
        </div>

        {expenses.length === 0 ? (
          <EmptyState
            title="No expenses recorded yet."
            description="Start tracking your daily spending by adding your first expense."
            actionLabel="Add Your First Expense"
            onAction={() => navigate('/add-expense')}
          />
        ) : filteredExpenses.length === 0 ? (
          <EmptyState
            title="No matching expenses found"
            description="Try adjusting your search query, category, or date range."
            actionLabel="Clear Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <ExpenseTable
            expenses={filteredExpenses}
            onEdit={(exp) => setEditingExpense(exp)}
            onDelete={(exp) => setDeletingExpense(exp)}
            showDescription
          />
        )}
      </div>

      {/* Edit Modal */}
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
                submitLabel="Save Changes"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(deletingExpense)}
        title="Delete Expense"
        message="Are you sure you want to delete this expense?"
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingExpense(null)}
      />
    </div>
  );
}
