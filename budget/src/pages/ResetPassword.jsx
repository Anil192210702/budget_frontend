import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { validatePassword } from '../utils/validation';
import AuthLayout from '../components/AuthLayout';

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { resetPassword } = useAuth();
  const { showNotification } = useNotification();

  const email = location.state?.email || sessionStorage.getItem('reset_email') || '';
  const resetToken =
    location.state?.resetToken || sessionStorage.getItem('reset_token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState('none');

  if (!email || !resetToken) {
    return <Navigate to="/forgot-password" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors = {};
    const pwdErr = validatePassword(newPassword, { checkStrength: true });
    if (pwdErr) {
      nextErrors.newPassword = pwdErr;
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await resetPassword({
      email,
      resetToken,
      newPassword,
      confirmPassword,
    });
    setIsSubmitting(false);

    if (!result.success) {
      const fieldErrors = {};
      const errData = result.data;
      if (errData && typeof errData === 'object') {
        if (errData.new_password) {
          fieldErrors.newPassword = Array.isArray(errData.new_password)
            ? errData.new_password.join(' ')
            : errData.new_password;
        }
        if (errData.confirm_password) {
          fieldErrors.confirmPassword = Array.isArray(errData.confirm_password)
            ? errData.confirm_password.join(' ')
            : errData.confirm_password;
        }
      }
      if (Object.keys(fieldErrors).length === 0) {
        fieldErrors.form = result.error;
      }
      setErrors(fieldErrors);
      showNotification(result.error, 'error');
      return;
    }

    sessionStorage.removeItem('reset_email');
    sessionStorage.removeItem('reset_token');
    showNotification(
      result.message || 'Password reset successful. Please log in.',
      'success'
    );
    navigate('/login', { replace: true });
  };

  return (
    <AuthLayout
      mode="login"
      focusedField={focusedField}
      isPasswordVisible={showNewPwd || showConfirmPwd}
    >
      <div className="auth-card">
        <Link to="/login" className="auth-back-link">
          <ArrowLeft size={16} />
          <span>Back to Login</span>
        </Link>

        <div className="auth-form-header">
          <h2 className="auth-form-title">Reset Password</h2>
          <p className="auth-form-subtitle">
            Create a strong new password for <strong>{email}</strong>.
          </p>
        </div>

        {errors.form && (
          <div className="auth-error-banner" role="alert">
            <span>{errors.form}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-new-password">
              New Password
            </label>
            <div className="input-wrapper">
              <Lock size={17} className="input-icon-left" />
              <input
                id="reset-new-password"
                type={showNewPwd ? 'text' : 'password'}
                className={`form-input has-left-icon has-right-icon ${
                  errors.newPassword ? 'error' : ''
                }`}
                placeholder="Enter new password"
                value={newPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('none')}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword || errors.form) {
                    setErrors((prev) => ({ ...prev, newPassword: '', form: '' }));
                  }
                }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowNewPwd((prev) => !prev)}
                aria-label={showNewPwd ? 'Hide password' : 'Show password'}
              >
                {showNewPwd ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.newPassword && (
              <span className="form-error">{errors.newPassword}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reset-confirm-password">
              Confirm Password
            </label>
            <div className="input-wrapper">
              <Lock size={17} className="input-icon-left" />
              <input
                id="reset-confirm-password"
                type={showConfirmPwd ? 'text' : 'password'}
                className={`form-input has-left-icon has-right-icon ${
                  errors.confirmPassword ? 'error' : ''
                }`}
                placeholder="Confirm new password"
                value={confirmPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('none')}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword || errors.form) {
                    setErrors((prev) => ({ ...prev, confirmPassword: '', form: '' }));
                  }
                }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowConfirmPwd((prev) => !prev)}
                aria-label={showConfirmPwd ? 'Hide password' : 'Show password'}
              >
                {showConfirmPwd ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="form-error">{errors.confirmPassword}</span>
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
                <span>Resetting Password...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={17} />
                <span>Reset Password</span>
              </>
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
