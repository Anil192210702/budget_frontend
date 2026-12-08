import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Sliders,
  Sun,
  Moon,
  Save,
  Eye,
  EyeOff,
  Pencil,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { validatePassword } from '../utils/validation';
import { getCurrencySymbol } from '../utils/formatCurrency';

function getInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, preferences, updatePreferences, changePassword } = useAuth();
  const { showNotification } = useNotification();

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdErrors, setPwdErrors] = useState({});
  const [isUpdatingPwd, setIsUpdatingPwd] = useState(false);

  // Preferences State
  const [currency, setCurrency] = useState(preferences?.currency || 'INR');
  const [dateFormat, setDateFormat] = useState(
    preferences?.dateFormat || 'DD MMM YYYY'
  );
  const [defaultBudget, setDefaultBudget] = useState(
    String(preferences?.defaultMonthlyBudget ?? 5000)
  );
  const [prefErrors, setPrefErrors] = useState({});

  const activeTheme = preferences?.theme === 'dark' ? 'dark' : 'light';
  const budgetSymbol = getCurrencySymbol(currency);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (isUpdatingPwd) return;

    const errors = {};

    if (!currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }

    const newPwdErr = validatePassword(newPassword, { checkStrength: true });
    if (newPwdErr) {
      errors.newPassword = newPwdErr;
    }

    if (!confirmNewPassword) {
      errors.confirmNewPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmNewPassword) {
      errors.confirmNewPassword = 'New passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setPwdErrors(errors);
      showNotification('Please fix the password form errors.', 'error');
      return;
    }

    setIsUpdatingPwd(true);
    const res = await changePassword({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });
    setIsUpdatingPwd(false);

    if (!res.success) {
      const fieldErrors = {};
      const errData = res.data;
      if (errData && typeof errData === 'object') {
        if (errData.current_password) {
          fieldErrors.currentPassword = Array.isArray(errData.current_password)
            ? errData.current_password.join(' ')
            : errData.current_password;
        }
        if (errData.new_password) {
          fieldErrors.newPassword = Array.isArray(errData.new_password)
            ? errData.new_password.join(' ')
            : errData.new_password;
        }
        if (errData.confirm_new_password) {
          fieldErrors.confirmNewPassword = Array.isArray(errData.confirm_new_password)
            ? errData.confirm_new_password.join(' ')
            : errData.confirm_new_password;
        }
      }
      if (Object.keys(fieldErrors).length === 0) {
        fieldErrors.currentPassword = res.error;
      }
      setPwdErrors(fieldErrors);
      showNotification(res.error, 'error');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPwdErrors({});
    showNotification(res.message || 'Password updated successfully.', 'success');
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    const errors = {};
    const parsedBudget = Number(defaultBudget);

    if (defaultBudget === '' || Number.isNaN(parsedBudget) || parsedBudget < 0) {
      errors.defaultBudget = 'Please enter a valid non-negative budget amount.';
    }

    if (Object.keys(errors).length > 0) {
      setPrefErrors(errors);
      showNotification('Please fix the preferences errors.', 'error');
      return;
    }

    updatePreferences({
      currency,
      dateFormat,
      defaultMonthlyBudget: Math.round(parsedBudget * 100) / 100,
    });
    setPrefErrors({});
    showNotification('Preferences saved successfully.', 'success');
  };

  const handleThemeSelect = (mode) => {
    updatePreferences({ theme: mode });
    showNotification(
      `Switched to ${mode === 'dark' ? 'Dark' : 'Light'} Mode.`,
      'success'
    );
  };

  return (
    <div className="settings-container">
      {/* 1. Page Header */}
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="page-heading">Settings</h2>
          <p className="page-subheading">
            Manage your account, preferences, and application appearance.
          </p>
        </div>
      </div>

      {/* 2. Account Settings Card */}
      <section className="card" aria-labelledby="account-settings-heading">
        <div className="settings-card-header">
          <div className="settings-card-title-row">
            <User size={18} className="text-primary" />
            <h3 id="account-settings-heading" className="card-title">
              Account Settings
            </h3>
          </div>
          <p className="card-subtitle">
            View your profile summary and manage your account password.
          </p>
        </div>

        <div className="settings-account-summary">
          <div className="settings-account-left">
            <div className="settings-avatar">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.fullName} />
              ) : (
                getInitials(user?.fullName)
              )}
            </div>

            <div className="settings-account-meta">
              <div className="settings-account-name-row">
                <span className="settings-account-name">
                  {user?.fullName || 'Student User'}
                </span>
                <span className="settings-status-pill">
                  <span className="settings-status-dot" />
                  Active Account
                </span>
              </div>
              <div className="settings-account-email">{user?.email}</div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/profile')}
          >
            <Pencil size={14} />
            <span>Edit Profile</span>
          </button>
        </div>

        <form
          className="settings-subsection"
          onSubmit={handlePasswordChange}
          noValidate
        >
          <div className="settings-card-title-row">
            <Lock size={16} className="text-secondary" />
            <h4 className="settings-subsection-title">Change Password</h4>
          </div>
          <p className="settings-subsection-desc">
            Update your local demonstration password. Use at least 6 characters with a
            letter and a number.
          </p>

          <div className="settings-password-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="curr-pwd">
                Current Password
              </label>
              <div className="input-wrapper">
                <input
                  id="curr-pwd"
                  type={showCurrentPwd ? 'text' : 'password'}
                  className={`form-input has-right-icon ${
                    pwdErrors.currentPassword ? 'error' : ''
                  }`}
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (pwdErrors.currentPassword) {
                      setPwdErrors((p) => ({ ...p, currentPassword: '' }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowCurrentPwd((prev) => !prev)}
                  aria-label={
                    showCurrentPwd ? 'Hide current password' : 'Show current password'
                  }
                >
                  {showCurrentPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {pwdErrors.currentPassword && (
                <span className="form-error">{pwdErrors.currentPassword}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-pwd">
                New Password
              </label>
              <div className="input-wrapper">
                <input
                  id="new-pwd"
                  type={showNewPwd ? 'text' : 'password'}
                  className={`form-input has-right-icon ${
                    pwdErrors.newPassword ? 'error' : ''
                  }`}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (pwdErrors.newPassword) {
                      setPwdErrors((p) => ({ ...p, newPassword: '' }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowNewPwd((prev) => !prev)}
                  aria-label={showNewPwd ? 'Hide new password' : 'Show new password'}
                >
                  {showNewPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {pwdErrors.newPassword && (
                <span className="form-error">{pwdErrors.newPassword}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-new-pwd">
                Confirm New Password
              </label>
              <div className="input-wrapper">
                <input
                  id="confirm-new-pwd"
                  type={showConfirmPwd ? 'text' : 'password'}
                  className={`form-input has-right-icon ${
                    pwdErrors.confirmNewPassword ? 'error' : ''
                  }`}
                  placeholder="Re-enter new password"
                  value={confirmNewPassword}
                  onChange={(e) => {
                    setConfirmNewPassword(e.target.value);
                    if (pwdErrors.confirmNewPassword) {
                      setPwdErrors((p) => ({ ...p, confirmNewPassword: '' }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPwd((prev) => !prev)}
                  aria-label={
                    showConfirmPwd
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {pwdErrors.confirmNewPassword && (
                <span className="form-error">{pwdErrors.confirmNewPassword}</span>
              )}
            </div>
          </div>

          <div className="settings-card-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isUpdatingPwd}
            >
              {isUpdatingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* 3. Preferences Card */}
      <section className="card" aria-labelledby="preferences-heading">
        <div className="settings-card-header">
          <div className="settings-card-title-row">
            <Sliders size={18} className="text-primary" />
            <h3 id="preferences-heading" className="card-title">
              Preferences
            </h3>
          </div>
          <p className="card-subtitle">
            Configure your currency, date formatting, and default monthly budget.
          </p>
        </div>

        <form onSubmit={handleSavePreferences} noValidate>
          <div className="settings-two-col">
            <div className="form-group">
              <label className="form-label" htmlFor="pref-currency">
                Currency
              </label>
              <p className="settings-field-desc">
                Select your preferred currency for displaying expenses.
              </p>
              <select
                id="pref-currency"
                className="form-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="INR">Indian Rupee (₹) – INR</option>
                <option value="USD">US Dollar ($) – USD</option>
                <option value="EUR">Euro (€) – EUR</option>
                <option value="GBP">British Pound (£) – GBP</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-date-format">
                Date Format
              </label>
              <p className="settings-field-desc">
                Choose how dates appear throughout the application.
              </p>
              <select
                id="pref-date-format"
                className="form-select"
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
              >
                <option value="DD MMM YYYY">02 Dec 2026</option>
                <option value="DD/MM/YYYY">02/12/2026</option>
                <option value="MM/DD/YYYY">12/02/2026</option>
                <option value="YYYY-MM-DD">2026-12-02</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pref-default-budget">
                Default Monthly Budget
              </label>
              <p className="settings-field-desc">
                Default spending limit used when a month does not have a custom budget.
              </p>
              <div className="input-wrapper">
                <span className="input-prefix-symbol">{budgetSymbol}</span>
                <input
                  id="pref-default-budget"
                  type="number"
                  min="0"
                  step="1"
                  className={`form-input has-prefix ${
                    prefErrors.defaultBudget ? 'error' : ''
                  }`}
                  value={defaultBudget}
                  onChange={(e) => {
                    setDefaultBudget(e.target.value);
                    if (prefErrors.defaultBudget) {
                      setPrefErrors((p) => ({ ...p, defaultBudget: '' }));
                    }
                  }}
                />
              </div>
              {prefErrors.defaultBudget && (
                <span className="form-error">{prefErrors.defaultBudget}</span>
              )}
            </div>
          </div>

          <div className="settings-card-actions">
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Preferences</span>
            </button>
          </div>
        </form>
      </section>

      {/* 4. Appearance Card */}
      <section className="card" aria-labelledby="appearance-heading">
        <div className="settings-card-header">
          <div className="settings-card-title-row">
            {activeTheme === 'dark' ? (
              <Moon size={18} className="text-primary" />
            ) : (
              <Sun size={18} className="text-primary" />
            )}
            <h3 id="appearance-heading" className="card-title">
              Appearance
            </h3>
          </div>
          <p className="card-subtitle">
            Customize the visual appearance of your application.
          </p>
        </div>

        <div style={{ marginBottom: '0.875rem' }}>
          <div className="setting-row-title">Theme Mode</div>
          <div className="setting-row-desc">
            Select a theme to apply immediately across all pages, charts, and modals.
          </div>
        </div>

        <div className="theme-cards-grid">
          <button
            type="button"
            className={`theme-option-card ${activeTheme === 'light' ? 'selected' : ''}`}
            onClick={() => handleThemeSelect('light')}
            aria-pressed={activeTheme === 'light'}
          >
            <div className="theme-preview light" aria-hidden="true">
              <div className="theme-preview-bar" />
              <div className="theme-preview-blocks">
                <div className="theme-preview-block primary" />
                <div className="theme-preview-block muted" />
                <div className="theme-preview-block muted" />
              </div>
            </div>

            <div className="theme-option-footer">
              <div>
                <div className="theme-option-title-row">
                  <Sun size={16} className="text-warning" />
                  <span>Light Mode</span>
                </div>
                <div className="theme-option-desc">
                  Clean white cards with crisp blue accents.
                </div>
              </div>
              {activeTheme === 'light' && (
                <span className="theme-active-badge">Active</span>
              )}
            </div>
          </button>

          <button
            type="button"
            className={`theme-option-card ${activeTheme === 'dark' ? 'selected' : ''}`}
            onClick={() => handleThemeSelect('dark')}
            aria-pressed={activeTheme === 'dark'}
          >
            <div className="theme-preview dark" aria-hidden="true">
              <div className="theme-preview-bar" />
              <div className="theme-preview-blocks">
                <div className="theme-preview-block primary" />
                <div className="theme-preview-block muted" />
                <div className="theme-preview-block muted" />
              </div>
            </div>

            <div className="theme-option-footer">
              <div>
                <div className="theme-option-title-row">
                  <Moon size={16} className="text-primary" />
                  <span>Dark Mode</span>
                </div>
                <div className="theme-option-desc">
                  Low-glare dark interface for night viewing.
                </div>
              </div>
              {activeTheme === 'dark' && (
                <span className="theme-active-badge">Active</span>
              )}
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
