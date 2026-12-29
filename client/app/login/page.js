'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { BRAND } from '@/lib/format';
import { Alert } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('login'); // 'login', 'forgot', 'generateCodes'

  // Forgot password form state
  const [resetUsername, setResetUsername] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPwd, setResetNewPwd] = useState('');
  const [resetConfirmPwd, setResetConfirmPwd] = useState('');
  const [showResetNew, setShowResetNew] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [notice, setNotice] = useState('');

  // Recovery codes generation state for admin first login
  const [generatedCodes, setGeneratedCodes] = useState(null);
  const [savedCodesChecked, setSavedCodesChecked] = useState(false);

  async function submitLogin(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api('/auth/login', { method: 'POST', body: { username, password } });
      if (res.needsRecoveryCodes) {
        setMode('generateCodes');
        setBusy(false);
      } else {
        router.replace('/dashboard');
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
      setPassword('');
    }
  }

  async function submitForgotPassword(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (resetNewPwd !== resetConfirmPwd) {
      return setError('New passwords do not match');
    }
    setBusy(true);
    try {
      await api('/auth/forgot-password', {
        method: 'POST',
        body: { username: resetUsername, code: resetCode, newPassword: resetNewPwd },
      });
      setNotice('Password changed. Please sign in.');
      setMode('login');
      setUsername(resetUsername);
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateCodes() {
    setBusy(true);
    setError('');
    try {
      const res = await api('/auth/recovery-codes', { method: 'POST' });
      setGeneratedCodes(res.codes);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">{BRAND}</div>
        <h1>Welcome Back</h1>
        <p className="sub">Sign in to access the Inventory Management System</p>

        <Alert>{error}</Alert>
        <Alert kind="ok">{notice}</Alert>

        {mode === 'login' && (
          <form onSubmit={submitLogin}>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="field">
              <div className="row-between">
                <label htmlFor="password" style={{ margin: 0 }}>
                  Password
                </label>
                <button
                  type="button"
                  className="link-btn"
                  style={{ fontSize: '13px', fontWeight: 'normal' }}
                  onClick={() => { setMode('forgot'); setError(''); }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="pwd-field" style={{ marginTop: 6 }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  onMouseDown={(e) => e.preventDefault()}
                  className="pwd-toggle"
                >
                  {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            <button className="btn" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={submitForgotPassword}>
            <h2>Reset Password</h2>
            <p className="sub" style={{ textAlign: 'left', marginBottom: 16 }}>
              Enter your username and one of your 10 recovery codes to set a new password.
            </p>
            <div className="field">
              <label htmlFor="reset-user">Username</label>
              <input
                id="reset-user"
                required
                autoFocus
                value={resetUsername}
                onChange={(e) => setResetUsername(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reset-code">Recovery Code (e.g. K7QX-M2PD-9TWB)</label>
              <input
                id="reset-code"
                required
                placeholder="K7QX-M2PD-9TWB"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reset-new">New Password (at least 8 chars)</label>
              <div className="pwd-field" style={{ marginTop: 6 }}>
                <input
                  id="reset-new"
                  type={showResetNew ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={resetNewPwd}
                  onChange={(e) => setResetNewPwd(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showResetNew ? 'Hide password' : 'Show password'}
                  aria-pressed={showResetNew}
                  onClick={() => setShowResetNew(!showResetNew)}
                  onMouseDown={(e) => e.preventDefault()}
                  className="pwd-toggle"
                >
                  {showResetNew ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            <div className="field">
              <label htmlFor="reset-confirm">Confirm New Password</label>
              <div className="pwd-field" style={{ marginTop: 6 }}>
                <input
                  id="reset-confirm"
                  type={showResetConfirm ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={resetConfirmPwd}
                  onChange={(e) => setResetConfirmPwd(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showResetConfirm ? 'Hide password' : 'Show password'}
                  aria-pressed={showResetConfirm}
                  onClick={() => setShowResetConfirm(!showResetConfirm)}
                  onMouseDown={(e) => e.preventDefault()}
                  className="pwd-toggle"
                >
                  {showResetConfirm ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
            <div className="inline-form" style={{ marginTop: 16 }}>
              <button className="btn" disabled={busy}>
                {busy ? 'Resetting…' : 'Reset Password'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => { setMode('login'); setError(''); }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {mode === 'generateCodes' && (
          <div>
            <h2>Save Your Recovery Codes</h2>
            <p className="sub" style={{ textAlign: 'left', marginBottom: 16 }}>
              As administrator, you must generate your one-time recovery codes now. Save these codes in a secure place. You won’t be able to see them again.
            </p>
            {!generatedCodes ? (
              <button className="btn" onClick={handleGenerateCodes} disabled={busy}>
                {busy ? 'Generating…' : 'Generate Recovery Codes'}
              </button>
            ) : (
              <div>
                <div style={{ background: '#fff', border: '1px solid var(--line)', padding: 16, borderRadius: 8, marginBottom: 16, fontFamily: 'monospace', fontSize: '14px', lineHeight: 1.6 }}>
                  {generatedCodes.map((c, i) => (
                    <div key={i}>{c}</div>
                  ))}
                </div>
                <div className="inline-form" style={{ marginBottom: 16 }}>
                  <button className="btn btn-ghost btn-small" onClick={() => window.print()}>Print</button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-small"
                    onClick={() => {
                      const blob = new Blob([generatedCodes.join('\n')], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'recovery-codes.txt';
                      a.click();
                    }}
                  >
                    Download as .txt
                  </button>
                  <button className="btn btn-ghost btn-small" onClick={() => {
                    navigator.clipboard.writeText(generatedCodes.join('\n'));
                    alert('Codes copied to clipboard.');
                  }}>
                    Copy all
                  </button>
                </div>
                <div className="field" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    id="saved-check"
                    style={{ width: 'auto' }}
                    checked={savedCodesChecked}
                    onChange={(e) => setSavedCodesChecked(e.target.checked)}
                  />
                  <label htmlFor="saved-check" style={{ margin: 0, fontWeight: 'normal', fontSize: '14px' }}>
                    I have saved these codes.
                  </label>
                </div>
                <button
                  className="btn"
                  style={{ marginTop: 12, width: '100%' }}
                  disabled={!savedCodesChecked}
                  onClick={() => router.replace('/dashboard')}
                >
                  Continue to Dashboard
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Icon components
function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeSlashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
      <line x1="4" y1="4" x2="20" y2="20" />
    </svg>
  );
}