import { Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_META } from '../utils/calculations';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';

export default function ExpenseTable({
  expenses,
  onEdit,
  onDelete,
  showDescription = true,
}) {
  const { preferences } = useAuth();
  const dateFormat = preferences?.dateFormat || 'DD MMM YYYY';

  return (
    <div className="table-responsive">
      <table className="expense-table">
        <thead>
          <tr>
            <th>Expense Title</th>
            <th>Category</th>
            <th>Date</th>
            {showDescription && <th>Description</th>}
            <th>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const meta = CATEGORY_META[expense.category] || CATEGORY_META.Others;
            return (
              <tr key={expense.id}>
                <td className="expense-title-cell">{expense.title}</td>
                <td>
                  <span
                    className="category-badge"
                    style={{
                      backgroundColor: meta.bgColor,
                      color: meta.color,
                    }}
                  >
                    <span
                      className="category-dot"
                      style={{ backgroundColor: meta.color }}
                    />
                    {expense.category}
                  </span>
                </td>
                <td>{formatDate(expense.date, dateFormat)}</td>
                {showDescription && (
                  <td className="expense-desc-cell" title={expense.description || ''}>
                    {expense.description || '—'}
                  </td>
                )}
                <td className="expense-amount-cell">
                  {formatCurrency(expense.amount)}
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-action-btn edit"
                      onClick={() => onEdit(expense)}
                      aria-label={`Edit ${expense.title}`}
                      title="Edit expense"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn delete"
                      onClick={() => onDelete(expense)}
                      aria-label={`Delete ${expense.title}`}
                      title="Delete expense"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
