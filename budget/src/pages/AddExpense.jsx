import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { useNotification } from '../context/NotificationContext';
import ExpenseForm from '../components/ExpenseForm';

export default function AddExpense() {
  const navigate = useNavigate();
  const { addExpense } = useExpenses();
  const { showNotification } = useNotification();

  const handleSave = async (expenseData) => {
    const result = await addExpense(expenseData);
    if (!result.success) {
      showNotification(result.error || 'Failed to add expense.', 'error');
      return;
    }
    showNotification(`"${expenseData.title}" added successfully.`, 'success');
    navigate('/expenses');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Add Expense</h2>
          <p className="page-subheading">
            Record a new daily expense and update your monthly budget.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
      </div>

      <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Expense Details</h3>
            <p className="card-subtitle">
              Fill in the transaction information below.
            </p>
          </div>
        </div>

        <ExpenseForm
          onSubmit={handleSave}
          onCancel={() => navigate('/expenses')}
          submitLabel="Save Expense"
        />
      </div>
    </div>
  );
}
