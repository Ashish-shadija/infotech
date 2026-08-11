import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth, type UserRole } from '../lib/AuthContext';
import './Dashboard.css';


// ── Types ─────────────────────────────────────────────────────────────────────
interface StatCard {
  label: string;
  value: string;
  badge: string;
  badgeClass: string;
  icon: string;
}

interface Order {
  id: string;
  customer: string;
  amount: string;
  status: string;
  statusClass: string;
  date: string;
}

interface Activity {
  text: string;
  time: string;
  color: string;
}

// ── Placeholder Data ──────────────────────────────────────────────────────────
const STATS: StatCard[] = [
  { label: 'Total Revenue', value: '0', badge: 'No data yet', badgeClass: 'badge-neutral', icon: '•' },
  { label: 'Active Orders', value: '0', badge: 'No data yet', badgeClass: 'badge-neutral', icon: '•' },
  { label: 'Customers', value: '0', badge: 'No data yet', badgeClass: 'badge-neutral', icon: '•' },
  { label: 'Low Stock Items', value: '0', badge: 'No alerts', badgeClass: 'badge-neutral', icon: '•' },
];

const RECENT_ORDERS: Order[] = [];

const ACTIVITIES: Activity[] = [];

const NAV_ITEMS = [
  { section: 'OVERVIEW', items: [{ icon: '📊', label: 'Dashboard', to: '/dashboard' }] },
  {
    section: 'SALES & CRM',
    items: [
      { icon: '👥', label: 'Customers', to: '/customers' },
      { icon: '📋', label: 'Orders', to: '/orders', badge: '8' },
      { icon: '🤝', label: 'Leads', to: '/leads' },
    ],
  },
  {
    section: 'WAREHOUSE',
    items: [
      { icon: '📦', label: 'Products', to: '/products' },
      { icon: '🏭', label: 'Inventory', to: '/inventory' },
      { icon: '🚚', label: 'Purchase Orders', to: '/purchase-orders' },
    ],
  },
  {
    section: 'ACCOUNTS',
    items: [
      { icon: '🧾', label: 'Invoices', to: '/invoices' },
      { icon: '💳', label: 'Payments', to: '/payments' },
      { icon: '📈', label: 'Reports', to: '/reports' },
    ],
  },
  {
    section: 'ADMIN',
    items: [
      { icon: '⚙️', label: 'Settings', to: '/settings' },
      { icon: '👤', label: 'Users', to: '/users' },
    ],
  },
];

const NAVIGATION_ACCESS: Record<string, UserRole[]> = {
  '/dashboard': ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  '/customers': ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  '/orders': ['ADMIN', 'SALES'],
  '/leads': ['ADMIN', 'SALES'],
  '/products': ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'],
  '/inventory': ['ADMIN', 'WAREHOUSE'],
  '/purchase-orders': ['ADMIN', 'WAREHOUSE'],
  '/invoices': ['ADMIN', 'ACCOUNTS'],
  '/payments': ['ADMIN', 'ACCOUNTS'],
  '/reports': ['ADMIN', 'ACCOUNTS'],
  '/settings': ['ADMIN'],
  '/users': ['ADMIN'],
};

// ── Component ─────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();

  const user = {
    name:     authUser?.name     || 'Guest',
    role:     authUser?.role     || 'GUEST',
    initials: authUser?.name
      ? authUser.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
      : 'G',
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };


  return (
    <div className="dashboard-layout">
      {/* ── Sidebar ─────────────────────────────────────────────────── */}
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
              NAVIGATION_ACCESS[item.to]?.includes(authUser?.role ?? 'ADMIN'),
            );
            if (!visibleItems.length) return null;
            return <div key={section.section}>
              <div className="sidebar-section-label">{section.section}</div>
              {visibleItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `sidebar-item ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="sidebar-icon">{item.icon}</span>
                  {item.label}
                  {'badge' in item && item.badge && (
                    <span className="sidebar-badge">{item.badge}</span>
                  )}
                </NavLink>
              ))}
            </div>;
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={handleLogout} title="Click to logout">
            <div className="sidebar-avatar">{user.initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-role">{user.role} · Logout</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────── */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <h1>Dashboard</h1>
            <p>Monday, 11 August 2026 · Good evening, {user.name.split(' ')[0]}</p>
          </div>
          <div className="topbar-right">
            <button className="topbar-icon-btn" title="Notifications">🔔</button>
            <button className="topbar-icon-btn" title="Search">🔍</button>
            <button className="topbar-icon-btn" title="Help">❓</button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          {/* Stats Grid */}
          <div className="stats-grid">
            {STATS.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-value">{stat.value}</div>
                <span className={`stat-badge ${stat.badgeClass}`}>{stat.badge}</span>
              </div>
            ))}
          </div>

          {/* Dashboard Grid */}
          <div className="dashboard-grid">
            {/* Recent Orders */}
            <div className="card">
              <div className="card-header flex justify-between items-center">
                <div>
                  <div className="section-title">Recent Orders</div>
                  <div className="section-subtitle">Last 24 hours across all customers</div>
                </div>
                <button className="btn btn-ghost text-sm">View all →</button>
              </div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_ORDERS.map((order) => (
                      <tr key={order.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                          {order.id}
                        </td>
                        <td>{order.customer}</td>
                        <td style={{ fontWeight: 600 }}>{order.amount}</td>
                        <td>
                          <span className={`stat-badge ${order.statusClass}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="text-muted">{order.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="card">
              <div className="card-header">
                <div className="section-title">Recent Activity</div>
                <div className="section-subtitle">Live system events</div>
              </div>
              <div className="card-body" style={{ padding: '0 24px' }}>
                <div className="activity-list">
                  {ACTIVITIES.map((act, i) => (
                    <div className="activity-item" key={i}>
                      <div
                        className="activity-dot"
                        style={{ background: act.color }}
                      />
                      <div>
                        <div className="activity-text">{act.text}</div>
                        <div className="activity-time">{act.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
