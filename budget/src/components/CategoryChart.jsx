import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/formatCurrency';
import EmptyState from './EmptyState';
import { PieChart as PieChartIcon } from 'lucide-react';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '0.6rem 0.85rem',
        boxShadow: 'var(--shadow-md)',
        fontSize: '0.8125rem',
      }}
    >
      <div style={{ fontWeight: 700, color: item.color }}>{item.name}</div>
      <div style={{ color: 'var(--text-dark)', marginTop: '0.15rem' }}>
        {formatCurrency(item.value)} ({item.percentage}%)
      </div>
    </div>
  );
}

export default function CategoryChart({ breakdown }) {
  if (!breakdown || breakdown.length === 0) {
    return (
      <EmptyState
        icon={PieChartIcon}
        title="No category data"
        description="Add expenses for this period to see your category-wise spending breakdown."
      />
    );
  }

  return (
    <div>
      <div style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={breakdown}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={88}
              paddingAngle={3}
              isAnimationActive={true}
              animationBegin={150}
              animationDuration={850}
              animationEasing="ease-out"
            >
              {breakdown.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="category-legend-list">
        {breakdown.map((item) => (
          <div key={item.name} className="category-legend-item">
            <div className="category-legend-left">
              <span
                className="category-dot"
                style={{ backgroundColor: item.color, width: 9, height: 9 }}
              />
              <span>{item.name}</span>
            </div>
            <div className="category-legend-right">
              <span>{item.percentage}%</span>
              <span className="category-legend-amount">
                {formatCurrency(item.value)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
