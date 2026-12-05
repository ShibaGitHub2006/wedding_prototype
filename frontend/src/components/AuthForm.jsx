import React, { useState } from 'react';
import { apiRequest } from '../api';

const ROLES = ['Admin', 'Event Organizer', 'Guest', 'Vendor'];

export default function AuthForm({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Event Organizer');
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);

    const trimmedPhone = phone.trim();
    if (mode === 'register' && !/^\d{10}$/.test(trimmedPhone)) {
      setStatus({
        type: 'error',
        text: 'Invalid phone number: must be exactly 10 digits with no letters or special characters.'
      });
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, phone: trimmedPhone, role };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      onAuthSuccess(data.user, data.token);
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setStatus(null);
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        <div className="window-titlebar">
          <span>Wedding Event Management</span>
          <span className="window-subtitle">{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
        </div>

        <div className="auth-body">
          <div className="auth-switch">
            <button
              type="button"
              className={`seg-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <div className="field-row">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="field-row">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-row">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="field-row">
                  <label htmlFor="auth-phone">Phone</label>
                  <input
                    id="auth-phone"
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="field-row">
                  <label htmlFor="auth-role">Role</label>
                  <select
                    id="auth-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {status && (
              <div className={`status-banner ${status.type}`}>{status.text}</div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Login'
                  : 'Register'}
              </button>
            </div>
          </form>

          {mode === 'login' && (
            <div className="demo-box">
              <div className="demo-box-title">Demo Credentials (Seeded Accounts)</div>
              <table className="demo-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Email</th>
                    <th>Password</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Admin</td>
                    <td>admin@wedding.com</td>
                    <td>password123</td>
                  </tr>
                  <tr>
                    <td>Event Organizer</td>
                    <td>organizer@wedding.com</td>
                    <td>password123</td>
                  </tr>
                  <tr>
                    <td>Guest</td>
                    <td>guest@wedding.com</td>
                    <td>password123</td>
                  </tr>
                  <tr>
                    <td>Vendor</td>
                    <td>vendor@wedding.com</td>
                    <td>password123</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
