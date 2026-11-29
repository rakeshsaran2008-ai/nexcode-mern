import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, Phone, ShieldCheck, ArrowRight, ArrowLeft, Sparkles, Info } from 'lucide-react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
}

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, verifyOtpRegister, googleLogin } = useAuth();
  const googleBtnRef = useRef(null);

  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [authConfig, setAuthConfig] = useState({ googleClientId: '', otpMode: 'demo-local' });
  const [gsiReady, setGsiReady] = useState(false);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign-Up 2-Step State (Step 1: Details -> Step 2: Phone OTP)
  const [signupStep, setSignupStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [otpMessage, setOtpMessage] = useState('');

  // Local notice when GOOGLE_CLIENT_ID isn't set in server/.env yet
  const [showGoogleSetupNote, setShowGoogleSetupNote] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/learn');
    }
  }, [user, navigate]);

  useEffect(() => {
    apiClient
      .getAuthConfig()
      .then((cfg) => setAuthConfig(cfg))
      .catch(() => {});
  }, []);

  // Initialize real Google Identity Services button whenever GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if (!authConfig.googleClientId || !googleBtnRef.current) return;

    const initGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false;
      window.google.accounts.id.initialize({
        client_id: authConfig.googleClientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setError('');
          setSubmitting(true);
          try {
            await googleLogin({ idToken: response.credential });
            navigate('/learn');
          } catch (err) {
            setError(err.message);
          } finally {
            setSubmitting(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 416,
        text: 'continue_with',
        shape: 'rectangular',
      });
      setGsiReady(true);
      return true;
    };

    if (!initGsi()) {
      const timer = setInterval(() => {
        if (initGsi()) clearInterval(timer);
      }, 300);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [authConfig.googleClientId, googleLogin, navigate]);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
      navigate('/learn');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiClient.sendOtp({
        fullName,
        email,
        phone,
        password,
        confirmPassword,
      });
      setDevOtpHint(res.devOtp || '');
      setOtpMessage(res.message || '');
      setSignupStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await verifyOtpRegister({ email, phone, otp });
      navigate('/learn');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await googleLogin({ email: 'alex.google@gmail.com', name: 'Alex Developer' });
      navigate('/learn');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '1.5rem auto' }}>
      <div className="card" style={{ padding: '1.85rem', display: 'grid', gap: '1.15rem' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.7rem' }}>
            {mode === 'login' ? 'Sign In to NexCode' : 'Create New Account'}
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
            {mode === 'login'
              ? 'Access 204 tutorials, 66 practice challenges & 30 skill tests.'
              : signupStep === 1
                ? 'Step 1 of 2: Enter your details & set a password.'
                : 'Step 2 of 2: Verify the OTP sent to your phone number.'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-2" style={{ gap: '0.5rem', background: 'var(--bg-code)', padding: '0.35rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Official Google OAuth Button (when GOOGLE_CLIENT_ID is set) or Setup Prompt */}
        {authConfig.googleClientId ? (
          <div style={{ display: 'grid', placeItems: 'center', minHeight: '44px' }}>
            <div ref={googleBtnRef} />
            {!gsiReady && <span className="muted" style={{ fontSize: '0.82rem' }}>Loading Google Sign-In...</span>}
          </div>
        ) : (
          <>
            <button
              type="button"
              className="btn"
              style={{
                width: '100%',
                background: '#ffffff',
                color: '#0f172a',
                borderColor: '#e2e8f0',
                fontWeight: 600,
              }}
              onClick={() => setShowGoogleSetupNote((prev) => !prev)}
              disabled={submitting}
            >
              <GoogleLogo /> Sign in with Google
            </button>

            {showGoogleSetupNote && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  background: 'rgba(56, 189, 248, 0.08)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  fontSize: '0.83rem',
                  lineHeight: 1.55,
                  display: 'grid',
                  gap: '0.6rem',
                }}
              >
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start', color: '#bae6fd' }}>
                  <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    To open Google&apos;s real <strong>accounts.google.com</strong> popup, add your free{' '}
                    <code>GOOGLE_CLIENT_ID</code> from Google Cloud Console into <code>server/.env</code> (with{' '}
                    <code>http://localhost:5000</code> in Authorized JavaScript origins).
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={handleDemoGoogleSignIn}
                  disabled={submitting}
                >
                  <Sparkles size={14} /> Continue With Local Demo Google Account
                </button>
              </div>
            )}
          </>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          <span>{mode === 'login' ? 'or sign in with email' : 'or sign up with phone OTP'}</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        </div>

        {error && (
          <div className="badge badge-danger" style={{ borderRadius: '10px', padding: '0.6rem 0.85rem', whiteSpace: 'normal' }}>
            {error}
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleEmailLogin} style={{ display: 'grid', gap: '0.9rem' }}>
            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <Mail size={14} /> Email Address
              </label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <Lock size={14} /> Password
              </label>
              <input
                type="password"
                className="input"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => login('alex@codecraft.dev', 'demo1234').then(() => navigate('/learn')).catch((e) => setError(e.message))}
              disabled={submitting}
            >
              Demo Login: alex@codecraft.dev
            </button>
          </form>
        )}

        {/* CREATE NEW ACCOUNT — STEP 1: PROFILE + PASSWORDS */}
        {mode === 'signup' && signupStep === 1 && (
          <form onSubmit={handleSendOtp} style={{ display: 'grid', gap: '0.85rem' }}>
            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.28rem' }}>
                <User size={14} /> Full Name
              </label>
              <input
                className="input"
                placeholder="e.g. Rakesh Kumar"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.28rem' }}>
                <Mail size={14} /> Email Address
              </label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.28rem' }}>
                <Phone size={14} /> Phone Number (for OTP)
              </label>
              <input
                type="tel"
                className="input"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.28rem' }}>
                <Lock size={14} /> Set New Password
              </label>
              <input
                type="password"
                className="input"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.28rem' }}>
                <Lock size={14} /> Confirm New Password
              </label>
              <input
                type="password"
                className="input"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
              />
              {confirmPassword && password !== confirmPassword && (
                <div style={{ color: '#fb7185', fontSize: '0.78rem', marginTop: '0.25rem' }}>
                  Passwords do not match
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Sending OTP...' : 'Send Verification OTP'} <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* CREATE NEW ACCOUNT — STEP 2: VERIFY PHONE OTP */}
        {mode === 'signup' && signupStep === 2 && (
          <form onSubmit={handleVerifyOtp} style={{ display: 'grid', gap: '0.9rem' }}>
            <div
              style={{
                padding: '0.8rem 0.95rem',
                borderRadius: '10px',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                fontSize: '0.86rem',
              }}
            >
              <div>{otpMessage}</div>
              {devOtpHint && (
                <div style={{ marginTop: '0.4rem', color: '#34d399', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  Demo OTP Code: {devOtpHint}
                </div>
              )}
            </div>

            <div>
              <label className="muted" style={{ fontSize: '0.83rem', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.3rem' }}>
                <ShieldCheck size={14} /> Enter 6-Digit Verification OTP
              </label>
              <input
                className="input"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', letterSpacing: '0.25em', textAlign: 'center' }}
                placeholder="123456"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-success" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Verify OTP & Create Account'}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setSignupStep(1);
                  setError('');
                }}
              >
                <ArrowLeft size={14} /> Edit Details
              </button>
              <button type="button" className="btn btn-sm" onClick={handleSendOtp} disabled={submitting}>
                Resend OTP
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
