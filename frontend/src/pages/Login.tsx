import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

type DemoRole = 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';

const DEMO_ROLES: { role: DemoRole; email: string; color: string }[] = [
  { role: 'Admin', email: 'admin@erp.local', color: '#4f46e5' },
  { role: 'Sales', email: 'sales@erp.local', color: '#10b981' },
  { role: 'Warehouse', email: 'warehouse@erp.local', color: '#f59e0b' },
  { role: 'Accounts', email: 'accounts@erp.local', color: '#ef4444' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // TODO: Replace with real auth API call in Task 2
      await new Promise((r) => setTimeout(r, 800)); // simulate network
      if (!email || !password) throw new Error('Please enter email and password');
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (email: string) => {
    setEmail(email);
    setPassword('demo-password');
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

          {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <div className="form-forgot">Forgot password?</div>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-btn"
              disabled={isLoading}
            >
              {isLoading ? <><span className="spinner" /> Signing in…</> : 'Sign in'}
            </button>
          </form>

          <div className="login-divider">Quick demo access</div>

          <div className="login-demo-roles">
            {DEMO_ROLES.map(({ role, email }) => (
              <button
                key={role}
                className="demo-role-btn"
                onClick={() => fillDemo(email)}
                type="button"
              >
                Login as {role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
