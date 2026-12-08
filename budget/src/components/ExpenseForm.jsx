import { useState } from 'react';
import { EXPENSE_CATEGORIES, validateExpenseForm } from '../utils/validation';
import { getTodayISO } from '../utils/formatCurrency';

export default function ExpenseForm({
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Expense',
}) {
  const [formData, setFormData] = useState({
    title: initialValues?.title || '',
    amount: initialValues?.amount !== undefined ? String(initialValues.amount) : '',
    category: initialValues?.category || 'Food',
    date: initialValues?.date || getTodayISO(),
    description: initialValues?.description || '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateExpenseForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      title: formData.title.trim(),
      amount: Number(formData.amount),
      category: formData.category,
      date: formData.date,
      description: formData.description.trim(),
    });
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label className="form-label" htmlFor="expense-title">
          Expense Title
        </label>
        <input
          id="expense-title"
          type="text"
          className={`form-input ${errors.title ? 'error' : ''}`}
          placeholder="e.g., Lunch, Bus Pass, Groceries"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="form-group">
          <label className="form-label" htmlFor="expense-amount">
            Amount (₹)
          </label>
          <input
            id="expense-amount"
            type="number"
            step="0.01"
            min="0.01"
            className={`form-input ${errors.amount ? 'error' : ''}`}
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
          />
          {errors.amount && <span className="form-error">{errors.amount}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="expense-category">
            Category
          </label>
          <select
            id="expense-category"
            className={`form-select ${errors.category ? 'error' : ''}`}
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="expense-date">
          Expense Date
        </label>
        <input
          id="expense-date"
          type="date"
          className={`form-input ${errors.date ? 'error' : ''}`}
          value={formData.date}
          onChange={(e) => handleChange('date', e.target.value)}
        />
        {errors.date && <span className="form-error">{errors.date}</span>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="expense-description">
          Description <span className="form-label-optional">(Optional)</span>
        </label>
        <textarea
          id="expense-description"
          className="form-textarea"
          placeholder="Add notes about this expense..."
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
        />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '0.75rem',
          marginTop: '0.5rem',
        }}
      >
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
