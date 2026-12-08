import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { validateEmail, validatePassword } from '../utils/validation';

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '#e2e8f0' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (password.length >= 8) score += 1;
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

  const strength = useMemo(
    () => getPasswordStrength(formData.password),
    [formData.password]
  );

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    const trimmedUsername = formData.fullName.trim();
    if (!trimmedUsername) {
      nextErrors.fullName = 'Username is required.';
    } else if (trimmedUsername.length < 2) {
      nextErrors.fullName = 'Username must be at least 2 characters.';
    } else if (!/^[a-zA-Z0-9_@+.-]+$/.test(trimmedUsername)) {
      nextErrors.fullName = 'Username may only contain letters, numbers, and @/./+/-/_.';
    }

    const emailErr = validateEmail(formData.email);
    if (emailErr) nextErrors.email = emailErr;

    if (!formData.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!/^[+\d\s()-]{7,18}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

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
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setErrors({ email: result.error });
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
                  onBlur={() => setFocusedField('none')}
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
                  placeholder="Phone number"
                  value={formData.phone}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField('none')}
                  onChange={(e) => updateField('phone', e.target.value)}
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
                onBlur={() => setFocusedField('none')}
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
                  placeholder="Min. 6 chars"
                  value={formData.password}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField('none')}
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
                  onBlur={() => setFocusedField('none')}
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
              <span>I agree to the Terms and Conditions</span>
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
    </AuthLayout>
  );
}
