import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import AuthLayout from '../components/AuthLayout';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp, resendOtp } = useAuth();
  const { showNotification } = useNotification();

  const email = location.state?.email || sessionStorage.getItem('reset_email') || '';
  const initialCooldown = location.state?.cooldownSeconds ?? 60;

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(initialCooldown);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (!email) {
    return <Navigate to="/forgot-password" replace />;
  }

  const handleOtpChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(digitsOnly);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isVerifying) return;

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit OTP sent to your email.');
      return;
    }

    setIsVerifying(true);
    const result = await verifyOtp({ email, otp });
    setIsVerifying(false);

    if (!result.success) {
      setError(result.error);
      showNotification(result.error, 'error');
      return;
    }

    sessionStorage.setItem('reset_email', email);
    sessionStorage.setItem('reset_token', result.resetToken);
    showNotification('OTP verified! Please set your new password.', 'success');
    navigate('/reset-password', {
      state: {
        email,
        resetToken: result.resetToken,
      },
      replace: true,
    });
  };

  const handleResend = async () => {
    if (countdown > 0 || isResending) return;

    setIsResending(true);
    const result = await resendOtp(email);
    setIsResending(false);

    if (!result.success) {
      if (result.data?.retry_after) {
        setCountdown(result.data.retry_after);
      }
      setError(result.error);
      showNotification(result.error, 'error');
      return;
    }

    setError('');
    setOtp('');
    setCountdown(result.cooldownSeconds ?? 60);
    showNotification(
      result.message || 'A new 6-digit OTP has been sent to your email.',
      'success'
    );
  };

  return (
    <AuthLayout mode="login" focusedField="none" inputLength={0}>
      <div className="auth-card">
        <Link to="/forgot-password" state={{ email }} className="auth-back-link">
          <ArrowLeft size={16} />
          <span>Change Email</span>
        </Link>

        <div className="auth-form-header">
          <h2 className="auth-form-title">Verify OTP</h2>
          <p className="auth-form-subtitle">
            Enter the 6-digit verification code sent to <strong>{email}</strong>. The
            code expires in 5 minutes.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="verify-otp-input">
              6-Digit OTP
            </label>
            <div className="input-wrapper">
              <KeyRound size={17} className="input-icon-left" />
              <input
                id="verify-otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className={`form-input has-left-icon ${error ? 'error' : ''}`}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={handleOtpChange}
                style={{ letterSpacing: '0.25em', fontWeight: 600 }}
              />
            </div>
            {error && <span className="form-error">{error}</span>}
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isVerifying}
          >
            {isVerifying ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={17} />
                <span>Verify OTP</span>
              </>
            )}
          </button>

          <div className="auth-form-row" style={{ marginTop: '0.25rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {countdown > 0
                ? `Resend OTP available in ${countdown}s`
                : "Didn't receive the code?"}
            </span>
            <button
              type="button"
              className="auth-link"
              onClick={handleResend}
              disabled={countdown > 0 || isResending}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: countdown > 0 || isResending ? 'not-allowed' : 'pointer',
                opacity: countdown > 0 || isResending ? 0.55 : 1,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <RefreshCw size={14} />
              <span>{isResending ? 'Resending...' : 'Resend OTP'}</span>
            </button>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
