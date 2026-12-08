export default function SummaryCard({
  label,
  value,
  description,
  icon: Icon,
  variant = 'blue',
  valueClassName = '',
}) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <span className="summary-card-label">{label}</span>
        {Icon && (
          <div className={`summary-card-icon ${variant}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className={`summary-card-value ${valueClassName}`}>{value}</div>
      {description && <div className="summary-card-desc">{description}</div>}
    </div>
  );
}
