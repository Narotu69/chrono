import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/useAuth';
import { forgotPassword, resetPassword } from '../api/auth';

type Mode = 'login' | 'register' | 'verify' | 'forgot' | 'reset';

// ── OTP Input Component ───────────────────────────────────────────────
interface OtpInputProps {
  value: string[];
  onChange: (val: string[]) => void;
  hasError?: boolean;
  disabled?: boolean;
}

function OtpInput({ value, onChange, hasError, disabled }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (idx: number, char: string) => {
    const digit = char.replace(/\D/g, '').slice(-1);
    const next = [...value];
    next[idx] = digit;
    onChange(next);
    if (digit && idx < 5) {
      refs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (value[idx]) {
        const next = [...value];
        next[idx] = '';
        onChange(next);
      } else if (idx > 0) {
        refs.current[idx - 1]?.focus();
        const next = [...value];
        next[idx - 1] = '';
        onChange(next);
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      refs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      refs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = Array(6).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    onChange(next);
    const focusIdx = Math.min(pasted.length, 5);
    refs.current[focusIdx]?.focus();
  };

  return (
    <div className={`otp-input-group${hasError ? ' otp-shake' : ''}`} onPaste={handlePaste}>
      {value.map((digit, idx) => (
        <input
          key={idx}
          ref={el => { refs.current[idx] = el; }}
          id={`otp-digit-${idx}`}
          className={`otp-box${digit ? ' otp-box-filled' : ''}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digit}
          onChange={e => handleChange(idx, e.target.value)}
          onKeyDown={e => handleKeyDown(idx, e)}
          onFocus={e => e.target.select()}
          disabled={disabled}
          autoComplete="off"
          aria-label={`OTP digit ${idx + 1}`}
        />
      ))}
    </div>
  );
}

// ── Resend OTP Button ─────────────────────────────────────────────────
interface ResendBtnProps {
  onResend: () => void;
  disabled?: boolean;
}

function ResendButton({ onResend, disabled }: ResendBtnProps) {
  const [cooldown, setCooldown] = useState(0);

  const handleClick = () => {
    onResend();
    setCooldown(60);
  };

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  return (
    <button
      type="button"
      className="auth-resend-btn"
      onClick={handleClick}
      disabled={disabled || cooldown > 0}
    >
      {cooldown > 0 ? (
        <span className="auth-resend-countdown">Resend in <strong>{cooldown}s</strong></span>
      ) : (
        'Resend OTP'
      )}
    </button>
  );
}

// ── Main AuthPage ─────────────────────────────────────────────────────
export default function AuthPage() {
  const { login, register, verifyEmail, resendOtp } = useAuth();
  const [mode, setMode] = useState<Mode>('login');

  // Shared fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // OTP field (6 digits as array)
  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [devOtp, setDevOtp] = useState('');
  // Derive the effective OTP: if devOtp is a complete 6-digit string, use it directly
  // instead of syncing via an effect (avoids cascading renders).
  const effectiveOtp = useMemo(
    () => (devOtp && devOtp.length === 6 ? devOtp.split('') : otp),
    [devOtp, otp]
  );
  const otpValue = effectiveOtp.join('');

  // Verify / Reset specific
  const [newPassword, setNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [otpPurpose, setOtpPurpose] = useState<'verify' | 'reset'>('verify');
  const [otpShake, setOtpShake] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const resetOtp = () => setOtp(Array(6).fill(''));

  const triggerShake = () => {
    setOtpShake(true);
    setTimeout(() => setOtpShake(false), 600);
  };

  const switchMode = useCallback((m: Mode) => {
    setMode(m);
    setError('');
    setSuccess('');
    setName('');
    setPassword('');
    setNewPassword('');
    resetOtp();
    setDevOtp('');
    if (m !== 'reset' && m !== 'forgot' && m !== 'verify') setEmail('');
  }, []);



  // ── Login ──────────────────────────────────────────────────────────
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.requiresVerification) {
        setDevOtp(result.devOtp ?? '');
        setOtpPurpose('verify');
        setSuccess('A verification OTP has been sent to your email.');
        setMode('verify');
      }
      // If login succeeds, App.tsx will redirect automatically via user state
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ── Register ───────────────────────────────────────────────────────
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      const res = await register(name.trim(), email, password);
      setDevOtp(res.devOtp ?? '');
      setOtpPurpose('verify');
      setSuccess('Account created! Check your email for the verification code.');
      setMode('verify');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ── Verify Email OTP ──────────────────────────────────────────────
  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (effectiveOtp.length < 6 || effectiveOtp.some(d => !d)) {
      setError('Please enter all 6 digits.');
      triggerShake();
      return;
    }

    setLoading(true);
    try {
      await verifyEmail(email, otpValue);
      // App.tsx will redirect automatically via user state
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid OTP.';
      setError(msg);
      triggerShake();
      resetOtp();
    } finally {
      setLoading(false);
    }
  };

  // ── Forgot Password ────────────────────────────────────────────────
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!email) { setError('Please enter your email address.'); return; }

    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setDevOtp(res.devOtp ?? '');
      setOtpPurpose('reset');
      setSuccess('A reset OTP has been sent to your email.');
      resetOtp();
      setMode('reset');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ── Reset Password ─────────────────────────────────────────────────
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (effectiveOtp.length < 6 || effectiveOtp.some(d => !d)) {
      setError('Please enter all 6 digits of the OTP.');
      triggerShake();
      return;
    }
    if (newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      await resetPassword(email, otpValue, newPassword);
      setSuccess('Password reset successfully! Redirecting to sign in…');
      setTimeout(() => switchMode('login'), 2000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong.';
      setError(msg);
      triggerShake();
      resetOtp();
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ─────────────────────────────────────────────────────
  const handleResend = async () => {
    try {
      const res = await resendOtp(email, otpPurpose);
      if (res.devOtp) setDevOtp(res.devOtp);
      setError('');
      setSuccess('A new OTP has been sent to your email.');
      resetOtp();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP.');
    }
  };

  const isAuthMode = mode === 'login' || mode === 'register';
  const isOtpMode = mode === 'verify' || mode === 'reset';

  return (
    <div className="auth-page">
      {/* Animated background */}
      <div className="bg-canvas" aria-hidden="true">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
        <div className="bg-orb bg-orb-4" />
        <div className="bg-stars" />
        <div className="bg-grid" />
      </div>

      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="3" />
              <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <span className="logo-text">Chrono</span>
        </div>

        <p className="auth-tagline">
          {mode === 'forgot' ? 'Reset your password' :
           isOtpMode && otpPurpose === 'verify' ? 'Verify your email' :
           isOtpMode && otpPurpose === 'reset' ? 'Enter your new password' :
           'Your personal smart calendar'}
        </p>

        {/* Mode tabs — only for login/register */}
        {isAuthMode && (
          <div className="auth-tabs">
            <button
              id="loginTab"
              className={`auth-tab${mode === 'login' ? ' active' : ''}`}
              onClick={() => switchMode('login')}
              type="button"
            >
              Sign In
            </button>
            <button
              id="registerTab"
              className={`auth-tab${mode === 'register' ? ' active' : ''}`}
              onClick={() => switchMode('register')}
              type="button"
            >
              Create Account
            </button>
          </div>
        )}

        {/* ── Forgot password form ── */}
        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={handleForgotSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-label" htmlFor="fpEmail">Email Address</label>
              <input
                id="fpEmail"
                className="auth-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            {error && <ErrorAlert>{error}</ErrorAlert>}
            {success && <SuccessAlert>{success}</SuccessAlert>}

            <button id="fpSubmitBtn" className="auth-submit" type="submit" disabled={loading}>
              {loading ? <span className="auth-spinner" /> : 'Send OTP'}
            </button>

            <p className="auth-switch">
              <button className="auth-switch-btn" type="button" onClick={() => switchMode('login')}>
                ← Back to Sign In
              </button>
            </p>
          </form>
        )}

        {/* ── OTP Verify / Reset form ── */}
        {isOtpMode && (
          <form
            className="auth-form"
            onSubmit={otpPurpose === 'verify' ? handleVerifySubmit : handleResetSubmit}
            noValidate
          >
            {/* Email hint */}
            <div className="otp-email-hint">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              OTP sent to <strong>{email || 'your email'}</strong>
            </div>

            {/* Dev OTP banner */}
            {devOtp && (
              <div className="auth-dev-token">
                <span className="auth-dev-token-label">🔑 Dev Mode — Your OTP</span>
                <div className="auth-dev-token-box">
                  <span id="devOtpValue" className="dev-otp-digits">{devOtp}</span>
                  <button
                    type="button"
                    className="auth-copy-btn"
                    onClick={() => {
                      navigator.clipboard.writeText(devOtp);
                      setOtp(devOtp.split(''));
                    }}
                    title="Copy & fill OTP"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                    Copy & Fill
                  </button>
                </div>
              </div>
            )}

            {/* 6-box OTP input */}
            <div className="auth-field">
              <label className="auth-label">Enter 6-Digit OTP</label>
              <OtpInput
                value={effectiveOtp}
                onChange={(val) => { setDevOtp(''); setOtp(val); }}
                hasError={otpShake}
                disabled={loading}
              />
            </div>

            {/* New password field (reset mode only) */}
            {otpPurpose === 'reset' && (
              <div className="auth-field">
                <label className="auth-label" htmlFor="rpNewPass">New Password</label>
                <div className="auth-input-wrap">
                  <input
                    id="rpNewPass"
                    className="auth-input"
                    type={showNewPass ? 'text' : 'password'}
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="auth-show-pass"
                    onClick={() => setShowNewPass(s => !s)}
                    aria-label={showNewPass ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon open={showNewPass} />
                  </button>
                </div>
              </div>
            )}

            {error && <ErrorAlert>{error}</ErrorAlert>}
            {success && <SuccessAlert>{success}</SuccessAlert>}

            <button
              id={otpPurpose === 'verify' ? 'verifyOtpBtn' : 'resetPasswordBtn'}
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? <span className="auth-spinner" /> :
               otpPurpose === 'verify' ? 'Verify Email' : 'Reset Password'}
            </button>

            {/* Resend + back links */}
            <div className="otp-footer">
              <ResendButton onResend={handleResend} disabled={loading} />
              <button
                type="button"
                className="auth-switch-btn"
                onClick={() => switchMode(otpPurpose === 'verify' ? 'login' : 'forgot')}
              >
                {otpPurpose === 'verify' ? '← Back to Sign In' : '← Change email'}
              </button>
            </div>
          </form>
        )}

        {/* ── Login / Register form ── */}
        {isAuthMode && (
          <form className="auth-form" onSubmit={mode === 'login' ? handleLoginSubmit : handleRegisterSubmit} noValidate>
            {mode === 'register' && (
              <div className="auth-field">
                <label className="auth-label" htmlFor="authName">Full Name</label>
                <input
                  id="authName"
                  className="auth-input"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={60}
                />
              </div>
            )}

            <div className="auth-field">
              <label className="auth-label" htmlFor="authEmail">Email</label>
              <input
                id="authEmail"
                className="auth-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label className="auth-label" htmlFor="authPassword">Password</label>
                {mode === 'login' && (
                  <button
                    id="forgotPasswordBtn"
                    type="button"
                    className="auth-forgot-link"
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setMode('forgot');
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="auth-input-wrap">
                <input
                  id="authPassword"
                  className="auth-input"
                  type={showPass ? 'text' : 'password'}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="auth-show-pass"
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            {error && <ErrorAlert>{error}</ErrorAlert>}

            <button id="authSubmitBtn" className="auth-submit" type="submit" disabled={loading}>
              {loading ? (
                <span className="auth-spinner" />
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>
        )}

        {isAuthMode && (
          <p className="auth-switch">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              className="auth-switch-btn"
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

// ── Small helper components ───────────────────────────────────────────

function ErrorAlert({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-error" role="alert">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {children}
    </div>
  );
}

function SuccessAlert({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-success" role="status">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/>
      </svg>
      {children}
    </div>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}
