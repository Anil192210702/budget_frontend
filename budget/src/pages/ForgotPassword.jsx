import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { validateEmail } from '../utils/validation';
import AuthLayout from '../components/AuthLayout';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { forgotPassword } = useAuth();
  const { showNotification } = useNotification();

  const initialEmail =
    location.state?.email || sessionStorage.getItem('reset_email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState('none');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    const cleanedEmail = email.trim().toLowerCase();
    setIsSubmitting(true);
    const result = await forgotPassword(cleanedEmail);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error);
      showNotification(result.error, 'error');
      return;
    }

    setError('');
    sessionStorage.setItem('reset_email', cleanedEmail);
    sessionStorage.removeItem('reset_token');
    showNotification(
      result.message || 'If an account exists, a 6-digit OTP has been sent.',
      'success'
    );
    navigate('/verify-otp', {
      state: {
        email: cleanedEmail,
        cooldownSeconds: result.cooldownSeconds ?? 60,
      },
    });
  };

  return (
    <AuthLayout
      mode="login"
      focusedField={focusedField}
      inputLength={focusedField === 'email' ? email.length : 0}
    >
      <div className="auth-card">
        <Link to="/login" className="auth-back-link">
          <ArrowLeft size={16} />
          <span>Back to Login</span>
        </Link>

        <div className="auth-form-header">
          <h2 className="auth-form-title">Forgot Password</h2>
          <p className="auth-form-subtitle">
            Enter your registered email address and we will send you a 6-digit OTP to
            reset your password.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">
              Email Address
            </label>
            <div className="input-wrapper">
              <Mail size={17} className="input-icon-left" />
              <input
                id="forgot-email"
                type="email"
                className={`form-input has-left-icon ${error ? 'error' : ''}`}
                placeholder="you@example.com"
                value={email}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField('none')}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>
            {error && <span className="form-error">{error}</span>}
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                <span>Sending OTP...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Send OTP</span>
              </>
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
