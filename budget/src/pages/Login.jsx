import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { validatePassword } from '../utils/validation';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showNotification } = useNotification();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('none');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Username or email is required.';
    }
    const passwordErr = validatePassword(password);

    if (passwordErr) nextErrors.password = passwordErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showNotification('Please fix the highlighted form errors.', 'error');
      return;
    }

    setIsSubmitting(true);
    const result = await login({ identifier: email, password, rememberMe });
    setIsSubmitting(false);

    if (!result.success) {
      setErrors({ form: result.error });
      showNotification(result.error, 'error');
      return;
    }

    showNotification(`Welcome back, ${result.user.fullName}!`, 'success');
    navigate('/dashboard', { replace: true });
  };

  return (
    <AuthLayout
      mode="login"
      focusedField={focusedField}
      inputLength={focusedField === 'email' ? email.length : 0}
      isPasswordVisible={showPassword}
    >
      <div className="auth-card">
        <div className="auth-card-header">
          <h2 className="auth-card-title">Welcome Back</h2>
          <p className="auth-card-subtitle">
            Sign in to manage your expenses.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {errors.form && (
            <div className="budget-status-banner red" role="alert">
              {errors.form}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Username or Email
            </label>
            <div className="input-wrapper">
              <Mail size={17} className="input-icon-left" />
              <input
                id="login-email"
                type="text"
                className={`form-input has-left-icon ${errors.email ? 'error' : ''}`}
                placeholder="Enter your username or email"
                value={email}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField('none')}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
              />
            </div>
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <div className="input-wrapper">
              <Lock size={17} className="input-icon-left" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input has-left-icon has-right-icon ${
                  errors.password ? 'error' : ''
                }`}
                placeholder="Enter your password"
                value={password}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('none')}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password}</span>}
          </div>

          <div className="auth-form-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember Me</span>
            </label>

            <Link to="/forgot-password" className="auth-link">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        <p className="auth-card-footer">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="auth-link">
            Create Account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
