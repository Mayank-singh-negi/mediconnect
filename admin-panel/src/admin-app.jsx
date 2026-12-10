import React, { useEffect, useState } from 'react';
import AdminDashboard from '../mediconnect_admin_dashboard.tsx';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');
const SESSION_KEY = 'mediconnect.admin.auth';

async function apiRequest(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let result = null;
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      result = { message: text };
    }
  }
  if (!response.ok) {
    const message = Array.isArray(result?.message) ? result.message.join(' ') : result?.message;
    const error = new Error(message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result;
}

function AdminApp() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState('email');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    const savedToken = sessionStorage.getItem(SESSION_KEY);
    if (!savedToken) {
      setCheckingSession(false);
      return () => { active = false; };
    }

    apiRequest('/auth/me', { token: savedToken })
      .then((user) => {
        if (!active) return;
        if (user?.role !== 'admin') {
          sessionStorage.removeItem(SESSION_KEY);
          setStatus('This account is not authorized for admin access.');
          return;
        }
        setEmail(user.email || '');
        setToken(savedToken);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401 || error.status === 403) {
          sessionStorage.removeItem(SESSION_KEY);
        }
        setStatus(error instanceof Error ? error.message : 'Unable to validate the admin session.');
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => { active = false; };
  }, []);

  const requestOtp = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const result = await apiRequest('/auth/admin/login-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setEmail(result.email || email.trim());
      setStage('otp');
      setStatus(result.developmentOtp
        ? `Development OTP: ${result.developmentOtp}`
        : 'A sign-in code was sent to the authorized admin email.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unable to send the sign-in code.');
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const result = await apiRequest('/auth/admin/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      });
      if (result.user?.role !== 'admin' || !result.token) {
        throw new Error('The server did not authorize this admin session.');
      }
      sessionStorage.setItem(SESSION_KEY, result.token);
      setToken(result.token);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unable to verify the sign-in code.');
    } finally {
      setBusy(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setToken('');
    setOtp('');
    setStage('email');
    setStatus('You have been signed out.');
  };

  if (checkingSession) {
    return <main className="admin-auth-shell"><p>Checking admin session…</p></main>;
  }

  if (token) {
    return (
      <AdminDashboard onLogout={logout} />
    );
  }

  return (
    <main className="admin-auth-shell">
      <section className="admin-auth-card">
        <div className="admin-auth-mark" aria-hidden="true">M</div>
        <p className="admin-auth-eyebrow">Restricted access</p>
        <h1>Admin sign in</h1>
        <p className="admin-auth-copy">
          {stage === 'email'
            ? 'Enter the authorized admin email to receive a one-time code.'
            : `Enter the six-digit code sent to ${email}.`}
        </p>

        {stage === 'email' ? (
          <form onSubmit={requestOtp}>
            <label htmlFor="admin-email">Admin email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <button type="submit" disabled={busy}>
              {busy ? 'Sending code…' : 'Send sign-in code'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp}>
            <label htmlFor="admin-otp">One-time code</label>
            <input
              id="admin-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
              required
            />
            <button type="submit" disabled={busy || otp.length !== 6}>
              {busy ? 'Verifying…' : 'Verify and continue'}
            </button>
            <button
              className="admin-auth-secondary"
              type="button"
              disabled={busy}
              onClick={() => {
                setStage('email');
                setOtp('');
                setStatus('');
              }}
            >
              Use a different email
            </button>
          </form>
        )}
        <p className="admin-auth-status" role="status" aria-live="polite">{status}</p>
      </section>
    </main>
  );
}

export default AdminApp;
