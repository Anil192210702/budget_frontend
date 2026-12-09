import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, UserPlus, X, FileText } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  validateEmail,
  validatePassword,
  validatePhone,
  validateUsername,
} from '../utils/validation';

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '#e2e8f0' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-zA-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: '#dc2626' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#f59e0b' };
  if (score === 3) return { score: 3, label: 'Good', color: '#2563eb' };
  return { score: 4, label: 'Strong', color: '#16a34a' };
}

export default function Signup() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('none');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [showTermsModal, setShowTermsModal] = useState(false);

  const strength = useMemo(
    () => getPasswordStrength(formData.password),
    [formData.password]
  );

  const validateSingleField = (field, value, nextFormData) => {
    if (field === 'fullName') return validateUsername(value);
    if (field === 'phone') return validatePhone(value);
    if (field === 'email') return validateEmail(value);
    if (field === 'password') return validatePassword(value, { checkStrength: true });
    if (field === 'confirmPassword') {
      if (!value) return 'Please confirm your password.';
      if (nextFormData.password !== value) return 'Passwords do not match.';
      return '';
    }
    if (field === 'agreeTerms') {
      return value ? '' : 'You must accept the Terms and Conditions to continue.';
    }
    return '';
  };

  const updateField = (field, value) => {
    const nextFormData = { ...formData, [field]: value };
    setFormData(nextFormData);
    if (errors[field] || (field === 'password' && errors.confirmPassword)) {
      setErrors((prev) => {
        const updated = { ...prev, [field]: validateSingleField(field, value, nextFormData) };
        if (field === 'password' && prev.confirmPassword) {
          updated.confirmPassword = validateSingleField(
            'confirmPassword',
            nextFormData.confirmPassword,
            nextFormData
          );
        }
        return updated;
      });
    }
  };

  const handleFieldBlur = (field) => {
    setFocusedField('none');
    const errMsg = validateSingleField(field, formData[field], formData);
    setErrors((prev) => ({ ...prev, [field]: errMsg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    const trimmedUsername = formData.fullName.trim();
    const usernameErr = validateUsername(trimmedUsername);
    if (usernameErr) nextErrors.fullName = usernameErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) nextErrors.email = emailErr;

    const phoneErr = validatePhone(formData.phone);
    if (phoneErr) nextErrors.phone = phoneErr;

    const passErr = validatePassword(formData.password, { checkStrength: true });
    if (passErr) nextErrors.password = passErr;

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.agreeTerms) {
      nextErrors.agreeTerms = 'You must accept the Terms and Conditions to continue.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showNotification('Please correct the errors in the registration form.', 'error');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      username: trimmedUsername,
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    });
    setIsSubmitting(false);

    if (!result.success) {
      const fieldErrors = {};
      const errData = result.data;
      if (errData && typeof errData === 'object') {
        const formatErr = (val) => (Array.isArray(val) ? val.join(' ') : String(val));
        if (errData.username) fieldErrors.fullName = formatErr(errData.username);
        if (errData.phone) fieldErrors.phone = formatErr(errData.phone);
        if (errData.email) fieldErrors.email = formatErr(errData.email);
        if (errData.password) fieldErrors.password = formatErr(errData.password);
        if (errData.confirm_password) {
          fieldErrors.confirmPassword = formatErr(errData.confirm_password);
        }
      }
      if (Object.keys(fieldErrors).length === 0) {
        fieldErrors.form = result.error;
      }
      setErrors((prev) => ({ ...prev, ...fieldErrors }));
      showNotification(result.error, 'error');
      return;
    }

    showNotification(
      'Account created successfully! Please log in with your credentials.',
      'success'
    );
    navigate('/login');
  };

  const activeLength =
    focusedField === 'fullName'
      ? formData.fullName.length
      : focusedField === 'email'
      ? formData.email.length
      : focusedField === 'phone'
      ? formData.phone.length
      : 0;

  const activePasswordVisible =
    focusedField === 'confirmPassword' ? showConfirmPassword : showPassword;

  return (
    <AuthLayout
      mode="signup"
      focusedField={focusedField}
      inputLength={activeLength}
      isPasswordVisible={activePasswordVisible}
    >
      <div className="auth-card">
        <div className="auth-card-header">
          <h2 className="auth-card-title">Create Your Account</h2>
          <p className="auth-card-subtitle">
            Get started with smarter money management.
          </p>
        </div>

        {errors.form && (
          <div className="auth-error-banner" role="alert">
            <span>{errors.form}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-form-two-col">
            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">
                Username
              </label>
              <div className="input-wrapper">
                <User size={16} className="input-icon-left" />
                <input
                  id="signup-name"
                  type="text"
                  className={`form-input has-left-icon ${errors.fullName ? 'error' : ''}`}
                  placeholder="Choose a username"
                  value={formData.fullName}
                  onFocus={() => setFocusedField('fullName')}
                  onBlur={() => handleFieldBlur('fullName')}
                  onChange={(e) => updateField('fullName', e.target.value)}
                />
              </div>
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-phone">
                Phone Number
              </label>
              <div className="input-wrapper">
                <Phone size={16} className="input-icon-left" />
                <input
                  id="signup-phone"
                  type="tel"
                  className={`form-input has-left-icon ${errors.phone ? 'error' : ''}`}
                  placeholder="10-digit mobile (6-9...)"
                  maxLength={10}
                  inputMode="numeric"
                  value={formData.phone}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => handleFieldBlur('phone')}
                  onChange={(e) =>
                    updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                />
              </div>
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-email">
              Email Address
            </label>
            <div className="input-wrapper">
              <Mail size={16} className="input-icon-left" />
              <input
                id="signup-email"
                type="email"
                className={`form-input has-left-icon ${errors.email ? 'error' : ''}`}
                placeholder="Enter your email address"
                value={formData.email}
                onFocus={() => setFocusedField('email')}
                onBlur={() => handleFieldBlur('email')}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </div>
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="auth-form-two-col">
            <div className="form-group">
              <label className="form-label" htmlFor="signup-password">
                Password
              </label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon-left" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input has-left-icon has-right-icon ${
                    errors.password ? 'error' : ''
                  }`}
                  placeholder="Min. 8 chars (A-Z, a-z, 0-9)"
                  value={formData.password}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => handleFieldBlur('password')}
                  onChange={(e) => updateField('password', e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-confirm-password">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon-left" />
                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className={`form-input has-left-icon has-right-icon ${
                    errors.confirmPassword ? 'error' : ''
                  }`}
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => handleFieldBlur('confirmPassword')}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          {formData.password && (
            <div className="pw-strength-wrap" aria-live="polite">
              <div className="pw-strength-bars">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className="pw-strength-bar"
                    style={{
                      backgroundColor:
                        level <= strength.score ? strength.color : '#e2e8f0',
                    }}
                  />
                ))}
              </div>
              <span
                className="pw-strength-label"
                style={{ color: strength.color }}
              >
                {strength.label}
              </span>
            </div>
          )}

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.agreeTerms}
                onChange={(e) => updateField('agreeTerms', e.target.checked)}
              />
              <span>
                I agree to the{' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => setShowTermsModal(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    font: 'inherit',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Terms and Conditions
                </button>
              </span>
            </label>
            {errors.agreeTerms && (
              <span className="form-error">{errors.agreeTerms}</span>
            )}
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus size={17} />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <p className="auth-card-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Login
          </Link>
        </p>
      </div>

      {showTermsModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          onClick={() => setShowTermsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 1000,
          }}
        >
          <div
            className="auth-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '560px',
              width: '100%',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '1.5rem',
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
                borderBottom: '1px solid var(--border-color, #e2e8f0)',
                paddingBottom: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} color="#2563eb" />
                <h3 id="terms-modal-title" style={{ margin: 0, fontSize: '1.15rem' }}>
                  Terms and Conditions — Personal Expense Tracker
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                aria-label="Close Terms and Conditions"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  color: 'inherit',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
                fontSize: '0.9rem',
                lineHeight: 1.55,
                color: 'var(--text-secondary, #334155)',
              }}
            >
              <p style={{ margin: 0 }}>
                <strong>1. Application Purpose:</strong> Personal Expense Tracker helps
                you record daily expenses, configure monthly budgets, view category
                breakdowns, and monitor overspending alerts for personal money
                management.
              </p>
              <p style={{ margin: 0 }}>
                <strong>2. Account &amp; Security:</strong> You are responsible for
                keeping your username, password, and 6-digit OTP verification codes
                confidential. Passwords are stored using secure cryptographic hashing.
              </p>
              <p style={{ margin: 0 }}>
                <strong>3. Data &amp; Privacy:</strong> Your profile, expense entries, and
                monthly budget records are stored securely in our database solely to
                deliver your dashboard, analytics, and account recovery features. We do
                not sell or share your financial data with third parties.
              </p>
              <p style={{ margin: 0 }}>
                <strong>4. Acceptable Use:</strong> You agree to provide accurate
                registration details and not misuse authentication, OTP email delivery,
                or API endpoints.
              </p>
              <p style={{ margin: 0 }}>
                <strong>5. Informational Disclaimer:</strong> Budget calculations and
                spending insights are provided for personal tracking only and do not
                constitute professional financial, accounting, or tax advice.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.75rem',
                marginTop: '1.25rem',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color, #e2e8f0)',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowTermsModal(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  updateField('agreeTerms', true);
                  setShowTermsModal(false);
                }}
              >
                Accept &amp; Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
