import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  IndianRupee,
  Calculator,
  Receipt,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import { EXPENSE_CATEGORIES } from '../utils/validation';
import {
  MONTH_NAMES,
  calculateCategoryBreakdown,
  calculateMonthlySeries,
  calculateTotalExpenses,
} from '../utils/calculations';
import { formatCurrency } from '../utils/formatCurrency';
import SummaryCard from '../components/SummaryCard';
import SpendingChart from '../components/SpendingChart';
import CategoryChart from '../components/CategoryChart';

export default function Analytics() {
  const { expenses } = useExpenses();
  const location = useLocation();
  const now = new Date();

  const [selectedMonth, setSelectedMonth] = useState(
    location.state?.month ?? String(now.getMonth())
  );
  const [selectedYear, setSelectedYear] = useState(
    location.state?.year ?? now.getFullYear()
  );
  const [selectedCategory, setSelectedCategory] = useState('All');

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

  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      if (!exp.date) return false;
      const [y, m] = exp.date.split('-').map(Number);
      if (y !== Number(selectedYear)) return false;
      if (selectedMonth !== 'All' && m - 1 !== Number(selectedMonth)) return false;
      if (selectedCategory !== 'All' && exp.category !== selectedCategory) return false;
      return true;
    });
  }, [expenses, selectedMonth, selectedYear, selectedCategory]);

  const yearCategoryFiltered = useMemo(() => {
    return expenses.filter((exp) => {
      if (!exp.date) return false;
      const [y] = exp.date.split('-').map(Number);
      if (y !== Number(selectedYear)) return false;
      if (selectedCategory !== 'All' && exp.category !== selectedCategory) return false;
      return true;
    });
  }, [expenses, selectedYear, selectedCategory]);

  const totalSpending = useMemo(
    () => calculateTotalExpenses(filteredExpenses),
    [filteredExpenses]
  );

  const averageExpense =
    filteredExpenses.length > 0 ? totalSpending / filteredExpenses.length : 0;

  const { breakdown, highestCategory, lowestCategory } = useMemo(
    () => calculateCategoryBreakdown(filteredExpenses),
    [filteredExpenses]
  );

  const monthlySeries = useMemo(
    () => calculateMonthlySeries(yearCategoryFiltered, selectedYear),
    [yearCategoryFiltered, selectedYear]
  );

  const periodLabel =
    selectedMonth === 'All'
      ? `All Months ${selectedYear}`
      : `${MONTH_NAMES[Number(selectedMonth)]} ${selectedYear}`;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Analytics</h2>
          <p className="page-subheading">
            Explore spending trends, category shares, and transaction averages.
          </p>
        </div>

        <div className="page-header-actions">
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '145px' }}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Filter by Month"
          >
            <option value="All">All Months</option>
            {MONTH_NAMES.map((m, idx) => (
              <option key={m} value={String(idx)}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '100px' }}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label="Filter by Year"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '150px' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by Category"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="summary-grid">
        <SummaryCard
          label="Total Spending"
          value={formatCurrency(totalSpending)}
          description={periodLabel}
          icon={IndianRupee}
          variant="blue"
        />

        <SummaryCard
          label="Average Expense"
          value={formatCurrency(averageExpense, true)}
          description="Per transaction average"
          icon={Calculator}
          variant="orange"
        />

        <SummaryCard
          label="Total Transactions"
          value={filteredExpenses.length}
          description={`Matching ${selectedCategory === 'All' ? 'all categories' : selectedCategory}`}
          icon={Receipt}
          variant="blue"
        />

        <SummaryCard
          label="Highest Category"
          value={highestCategory ? highestCategory.name : '—'}
          description={
            highestCategory
              ? `${formatCurrency(highestCategory.value)} (${highestCategory.percentage}%)`
              : 'No data'
          }
          icon={TrendingUp}
          variant="red"
        />
      </div>

      {/* Lowest Spending Category Callout */}
      {lowestCategory && (
        <div
          className="card mb-6"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div className="summary-card-icon green">
              <TrendingDown size={20} />
            </div>
            <div>
              <div className="text-secondary" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                Lowest Spending Category ({periodLabel})
              </div>
              <div style={{ fontSize: '1.0625rem', fontWeight: 700 }}>
                {lowestCategory.name} &mdash; {formatCurrency(lowestCategory.value)} (
                {lowestCategory.percentage}%)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="analytics-charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Expense Bar Chart ({selectedYear})</h3>
              <p className="card-subtitle">
                Comparison across months for{' '}
                {selectedCategory === 'All' ? 'all categories' : selectedCategory}
              </p>
            </div>
          </div>
          <SpendingChart data={monthlySeries} type="bar" />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Category-Wise Donut Chart</h3>
              <p className="card-subtitle">Share of spending for {periodLabel}</p>
            </div>
          </div>
          <CategoryChart breakdown={breakdown} />
        </div>

        <div className="card analytics-full-chart">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Spending Trend ({selectedYear})</h3>
              <p className="card-subtitle">
                Line chart tracking how your monthly spending changes over {selectedYear}
              </p>
            </div>
          </div>
          <SpendingChart data={monthlySeries} type="line" height={310} />
        </div>
      </div>
    </div>
  );
}
