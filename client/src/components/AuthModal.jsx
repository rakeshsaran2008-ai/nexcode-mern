import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('javascript');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ username, email, password, preferredLanguage });
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('alex@codecraft.dev', 'demo1234');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>{mode === 'login' ? 'Sign In to NexCode' : 'Create Developer Account'}</h3>
          <button type="button" className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <button
          type="button"
          className="btn"
          style={{ width: '100%', marginBottom: '1rem', borderColor: 'rgba(56,189,248,0.4)' }}
          onClick={handleDemoLogin}
          disabled={submitting}
        >
          <Sparkles size={16} color="#38bdf8" /> One-Click Demo Login (alex_dev)
        </button>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
          {mode === 'register' && (
            <div>
              <label className="muted" style={{ fontSize: '0.84rem' }}>Username</label>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. dev_ninja"
                required
              />
            </div>
          )}

          <div>
            <label className="muted" style={{ fontSize: '0.84rem' }}>Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="muted" style={{ fontSize: '0.84rem' }}>Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
              minLength={6}
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="muted" style={{ fontSize: '0.84rem' }}>Primary Language</label>
              <select
                className="select"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="typescript">TypeScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
                <option value="csharp">C#</option>
                <option value="sql">SQL</option>
                <option value="ruby">Ruby</option>
              </select>
            </div>
          )}

          {error && (
            <div className="badge badge-danger" style={{ borderRadius: '10px', padding: '0.55rem 0.75rem' }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="muted" style={{ marginTop: '1rem', fontSize: '0.86rem', textAlign: 'center' }}>
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#38bdf8',
              cursor: 'pointer',
              fontWeight: 600,
              padding: 0,
            }}
          >
            {mode === 'login' ? 'Register an account' : 'Sign in instead'}
          </button>
        </p>
      </div>
    </div>
  );
}
