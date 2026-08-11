import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import './Login.css';

type DemoRole = 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';

const DEMO_ROLES: { role: DemoRole; email: string; color: string; desc: string }[] = [
  { role: 'Admin',     email: 'admin@erp.local',     color: '#4f46e5', desc: 'Full access'        },
  { role: 'Sales',     email: 'sales@erp.local',     color: '#10b981', desc: 'CRM & Challans'      },
  { role: 'Warehouse', email: 'warehouse@erp.local',  color: '#f59e0b', desc: 'Stock & Products'    },
  { role: 'Accounts',  email: 'accounts@erp.local',   color: '#ef4444', desc: 'Read-only reporting' },
];

export default function LoginPage() {
  const navigate    = useNavigate();
  const location    = useLocation();
  const { login }   = useAuth();

  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState('');

  // Redirect back to original destination after login
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setError(apiErr?.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('demo1234');
    setError('');
  };

  return (
    <div className="login-page">
      {/* ── Left Branding Panel ─────────────────────────────────────── */}
      <div className="login-left">
        <div className="login-branding">
          <div className="login-logo">
            <div className="logo-icon">🏭</div>
            <div className="logo-text">
              ERP + CRM Portal
              <span>Wholesale &amp; Distribution</span>
            </div>
          </div>

          <h1 className="login-headline">
            Operate smarter,<br />
            <em>scale faster.</em>
          </h1>
          <p className="login-subtext">
            A unified operations platform for wholesale and distribution —
            manage orders, inventory, customers, and financials in one place.
          </p>

          <div className="login-features">
            {[
              'Real-time inventory &amp; warehouse management',
              'Customer relationship management (CRM)',
              'Purchase orders &amp; vendor management',
              'Accounts receivable &amp; payable tracking',
              'Role-based access for your entire team',
            ].map((f) => (
              <div className="login-feature" key={f}>
                <div className="feature-dot" />
                <span dangerouslySetInnerHTML={{ __html: f }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Login Panel ────────────────────────────────────────── */}
      <div className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to your workspace to continue</p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 20 }} id="login-error">
              {error}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate id="login-form">
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <div className="form-forgot">Forgot password?</div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              className="btn btn-primary login-btn"
              disabled={isLoading}
            >
              {isLoading ? <><span className="spinner" /> Signing in…</> : 'Sign in'}
            </button>
          </form>

          <div className="login-divider">Quick demo access</div>

          <div className="login-demo-roles">
            {DEMO_ROLES.map(({ role, email: demoEmail, desc }) => (
              <button
                key={role}
                id={`demo-${role.toLowerCase()}`}
                className="demo-role-btn"
                onClick={() => fillDemo(demoEmail)}
                type="button"
                title={desc}
              >
                <span>{role}</span>
                <span style={{ fontSize: 10, opacity: 0.7 }}>{desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
