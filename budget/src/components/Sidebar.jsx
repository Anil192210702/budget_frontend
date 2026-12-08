import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ReceiptText,
  PlusCircle,
  PiggyBank,
  BarChart3,
  User,
  Settings,
  LogOut,
  ChevronLeft,
} from 'lucide-react';
import walletIcon from '../assets/Wallet_Icon.png';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import ConfirmationModal from './ConfirmationModal';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/expenses', label: 'All Expenses', icon: ReceiptText },
  { to: '/add-expense', label: 'Add Expense', icon: PlusCircle },
  { to: '/budget', label: 'Monthly Budget', icon: PiggyBank },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { logout } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    onCloseMobile();
    logout();
    showNotification('You have been logged out.', 'info');
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
      >
        <div className="sidebar-header">
          <NavLink
            to="/dashboard"
            className="sidebar-brand"
            title={collapsed ? 'Expand sidebar' : 'Expense Tracker'}
            onClick={(e) => {
              if (collapsed) {
                e.preventDefault();
                onToggleCollapse();
                return;
              }
              onCloseMobile();
            }}
          >
            <div className="sidebar-brand-icon" style={{ background: 'transparent', boxShadow: 'none' }}>
              <img
                src={walletIcon}
                alt="Expense Tracker Logo"
                style={{ width: '36px', height: '36px', objectFit: 'contain', borderRadius: '8px' }}
              />
            </div>
            <span className="sidebar-brand-name">Expense Tracker</span>
          </NavLink>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft
              size={16}
              style={{
                transform: collapsed ? 'rotate(180deg)' : 'none',
                transition: 'transform 200ms ease',
              }}
            />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `sidebar-nav-item ${isActive ? 'active' : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={19} style={{ flexShrink: 0 }} />
              <span className="sidebar-nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={() => setShowLogoutConfirm(true)}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={19} style={{ flexShrink: 0 }} />
            <span className="sidebar-footer-text">Logout</span>
          </button>
        </div>
      </aside>

      <ConfirmationModal
        isOpen={showLogoutConfirm}
        title="Confirm Logout"
        message="Are you sure you want to log out of your account?"
        confirmLabel="Logout"
        cancelLabel="Cancel"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </>
  );
}
