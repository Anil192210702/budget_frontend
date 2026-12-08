import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Calendar } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';
import {
  MONTH_NAMES,
  calculateTotalExpenses,
  filterExpensesByMonthYear,
  getBudgetStatus,
} from '../utils/calculations';
import ProfileDropdown from './ProfileDropdown';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/expenses': 'All Expenses',
  '/add-expense': 'Add Expense',
  '/budget': 'Monthly Budget',
  '/analytics': 'Analytics',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export default function Navbar({ onOpenMobileSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { expenses, getMonthlyBudget, searchQuery, setSearchQuery } = useExpenses();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentMonthLabel = `${MONTH_NAMES[currentMonth]} ${currentYear}`;

  const currentExpenses = filterExpensesByMonthYear(
    expenses,
    currentMonth,
    currentYear
  );
  const currentSpent = calculateTotalExpenses(currentExpenses);
  const currentBudget = getMonthlyBudget(currentMonth, currentYear);
  const budgetStatus = getBudgetStatus(currentBudget, currentSpent);

  const pageTitle = PAGE_TITLES[location.pathname] || 'Expense Tracker';

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim() && location.pathname !== '/expenses') {
      navigate('/expenses');
    }
  };

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn navbar-mobile-trigger"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <h1 className="navbar-page-title">{pageTitle}</h1>
      </div>

      <div className="navbar-right">
        <div className="navbar-search">
          <Search size={15} className="navbar-search-icon" />
          <input
            type="search"
            className="navbar-search-input"
            placeholder="Search expenses..."
            value={searchQuery}
            onChange={handleSearchChange}
            aria-label="Search expenses"
          />
        </div>

        <div className="navbar-date-pill" title="Current month and year">
          <Calendar size={14} />
          <span>{currentMonthLabel}</span>
        </div>

        <div className="navbar-notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="navbar-icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {budgetStatus.status !== 'green' && <span className="navbar-notif-dot" />}
          </button>

          {notifOpen && (
            <div className="navbar-notif-dropdown">
              <div className="navbar-notif-title">Budget Alerts</div>
              <div className="navbar-notif-item">
                <strong>{currentMonthLabel}:</strong> {budgetStatus.message}{' '}
                <div className="text-secondary mt-1">{budgetStatus.detailMessage}</div>
              </div>
              <div className="navbar-notif-item">
                You have <strong>{currentExpenses.length}</strong> recorded{' '}
                {currentExpenses.length === 1 ? 'transaction' : 'transactions'} this
                month.
              </div>
            </div>
          )}
        </div>

        <ProfileDropdown />
      </div>
    </header>
  );
}
