import { CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

export default function BudgetProgress({ budgetStatus }) {
  const { budget, spent, percentageUsed, status, message, detailMessage } =
    budgetStatus;

  const clampedWidth = Math.min(Math.max(percentageUsed, 0), 100);

  const StatusIcon =
    status === 'red'
      ? AlertOctagon
      : status === 'orange'
      ? AlertTriangle
      : CheckCircle2;

  return (
    <div className="budget-progress-card">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
            Budget Utilization
          </span>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
            {budget > 0 ? `${percentageUsed}%` : 'Not Set'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
            Spent vs Budget
          </span>
          <div style={{ fontSize: '0.95rem', fontWeight: 600 }}>
            {formatCurrency(spent)} / {formatCurrency(budget)}
          </div>
        </div>
      </div>

      <div className="budget-bar-track" aria-label="Budget progress bar">
        <div
          className={`budget-bar-fill ${status}`}
          style={{ width: `${clampedWidth}%` }}
        />
      </div>

      <div className={`budget-status-banner ${status}`} role="status">
        <StatusIcon size={19} style={{ flexShrink: 0 }} />
        <div>
          <div>{message}</div>
          <div style={{ fontWeight: 500, fontSize: '0.8125rem', marginTop: '0.1rem' }}>
            {detailMessage}
          </div>
        </div>
      </div>
    </div>
  );
}
