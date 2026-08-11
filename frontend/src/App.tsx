import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/Login';
import DashboardPage from './pages/Dashboard';
import CustomersPage from './pages/customers/CustomersPage';
import CustomerDetailPage from './pages/customers/CustomerDetailPage';
import ChallanListPage from './pages/challans/ChallanListPage';
import NewChallanPage from './pages/challans/NewChallanPage';
import ChallanDetailPage from './pages/challans/ChallanDetailPage';
import ProductsPage from './pages/products/ProductsPage';
import './pages/Dashboard.css'; // shared sidebar/layout styles

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public ──────────────────────────────────────────────── */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />

          {/* ── Protected: Dashboard ────────────────────────────────── */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* ── Protected: Customers ────────────────────────────────── */}
          <Route
            path="/customers"
            element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <AppShell>
                  <CustomersPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers/:id"
            element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <AppShell>
                  <CustomerDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* ── Protected: Sales Challans (ADMIN/SALES/ACCOUNTS, WAREHOUSE 403) ── */}
          <Route
            path="/challans"
            element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <AppShell>
                  <ChallanListPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/challans/new"
            element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <AppShell>
                  <NewChallanPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/challans/:id"
            element={
              <ProtectedRoute roles={['ADMIN', 'SALES']}>
                <AppShell>
                  <ChallanDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* ── Protected: Products ─────────────────────────────────── */}
          <Route
            path="/products"
            element={
              <ProtectedRoute roles={['ADMIN', 'WAREHOUSE']}>
                <AppShell>
                  <ProductsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          {/* ── Stubs for future routes ──────────────────────────────── */}
          {['/orders','/leads','/inventory','/purchase-orders','/invoices','/payments','/reports','/settings','/users'].map((path) => (
            <Route
              key={path}
              path={path}
              element={
              <ProtectedRoute roles={
                path === '/orders' || path === '/leads'
                  ? ['ADMIN', 'SALES']
                  : path === '/inventory' || path === '/purchase-orders'
                    ? ['ADMIN', 'WAREHOUSE']
                    : path === '/invoices' || path === '/payments' || path === '/reports'
                      ? ['ADMIN', 'ACCOUNTS']
                      : ['ADMIN']
              }>
                  <AppShell>
                    <PlaceholderPage title={path.slice(1).replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())} />
                  </AppShell>
                </ProtectedRoute>
              }
            />
          ))}

          {/* ── 404 ─────────────────────────────────────────────────── */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

// ── App Shell (sidebar layout for inner pages) ────────────────────────────────
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth, type UserRole } from './lib/AuthContext';

const NAV_ITEMS = [
  { section: 'OVERVIEW', items: [{ icon: '📊', label: 'Dashboard', to: '/dashboard' }] },
  {
    section: 'SALES & CRM',
    items: [
      { icon: '👥', label: 'Customers',      to: '/customers' },
      { icon: '📋', label: 'Sales Challans', to: '/challans' },
      { icon: '🤝', label: 'Leads',          to: '/leads' },
    ],
  },
  {
    section: 'WAREHOUSE',
    items: [
      { icon: '📦', label: 'Products & Stock', to: '/products' },
      { icon: '🏭', label: 'Inventory',        to: '/inventory' },
      { icon: '🚚', label: 'Purchase Orders',  to: '/purchase-orders' },
    ],
  },
  {
    section: 'ACCOUNTS',
    items: [
      { icon: '🧾', label: 'Invoices',  to: '/invoices' },
      { icon: '💳', label: 'Payments',  to: '/payments' },
      { icon: '📈', label: 'Reports',   to: '/reports' },
    ],
  },
  {
    section: 'ADMIN',
    items: [
      { icon: '⚙️', label: 'Settings', to: '/settings' },
      { icon: '👤', label: 'Users',    to: '/users' },
    ],
  },
];

const NAVIGATION_ACCESS: Record<string, UserRole[]> = {
  '/dashboard': ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  '/customers': ['ADMIN', 'SALES'],
  '/challans': ['ADMIN', 'SALES'],
  '/leads': ['ADMIN', 'SALES'],
  '/products': ['ADMIN', 'WAREHOUSE'],
  '/inventory': ['ADMIN', 'WAREHOUSE'],
  '/purchase-orders': ['ADMIN', 'WAREHOUSE'],
  '/invoices': ['ADMIN', 'ACCOUNTS'],
  '/payments': ['ADMIN', 'ACCOUNTS'],
  '/reports': ['ADMIN', 'ACCOUNTS'],
  '/settings': ['ADMIN'],
  '/users': ['ADMIN'],
};

function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.name || 'User';
  const initials    = displayName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">🏭</div>
            <div className="sidebar-logo-text">
              ERP + CRM
              <span>Operations Portal</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((section) => {
            const visibleItems = section.items.filter((item) =>
              user && NAVIGATION_ACCESS[item.to]?.includes(user.role),
            );
            if (!visibleItems.length) return null;
            return <div key={section.section}>
              <div className="sidebar-section-label">{section.section}</div>
              {visibleItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
                >
                  <span className="sidebar-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>;
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={handleLogout} title="Click to logout" style={{ cursor: 'pointer' }}>
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{displayName}</div>
              <div className="sidebar-user-role">{user?.role} · Logout</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <main className="page-content" style={{ paddingTop: 24 }}>
          {children}
        </main>
      </div>
    </div>
  );
}

// ── Placeholder ───────────────────────────────────────────────────────────────
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 16, minHeight: 400,
    }}>
      <div style={{ fontSize: 48 }}>🚧</div>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{title}</h2>
      <p style={{ color: '#64748b', fontSize: 14 }}>This section is coming in a future task.</p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 12, background: '#f8fafc',
    }}>
      <h1 style={{ margin: 0, fontSize: 32, color: '#0f172a' }}>Page not found</h1>
      <p style={{ margin: 0, color: '#64748b' }}>The page you requested does not exist.</p>
      <a href="/dashboard" style={{ color: '#4f46e5', fontWeight: 600 }}>Back to dashboard</a>
    </div>
  );
}

export default App;
