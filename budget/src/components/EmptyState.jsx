import { ReceiptText } from 'lucide-react';

export default function EmptyState({
  icon: Icon = ReceiptText,
  title = 'No expenses recorded yet.',
  description = 'Start tracking your daily spending by adding your first expense.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={26} />
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary mt-2" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
