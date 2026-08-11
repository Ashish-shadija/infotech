import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/Login';
import DashboardPage from './pages/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected (placeholder — guard will be added in Task 2) */}
        <Route path="/dashboard" element={<DashboardPage />} />

        {/* Stubs for future routes */}
        <Route path="/customers" element={<PlaceholderPage title="Customers" />} />
        <Route path="/orders" element={<PlaceholderPage title="Orders" />} />
        <Route path="/leads" element={<PlaceholderPage title="Leads" />} />
        <Route path="/products" element={<PlaceholderPage title="Products" />} />
        <Route path="/inventory" element={<PlaceholderPage title="Inventory" />} />
        <Route path="/purchase-orders" element={<PlaceholderPage title="Purchase Orders" />} />
        <Route path="/invoices" element={<PlaceholderPage title="Invoices" />} />
        <Route path="/payments" element={<PlaceholderPage title="Payments" />} />
        <Route path="/reports" element={<PlaceholderPage title="Reports" />} />
        <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
        <Route path="/users" element={<PlaceholderPage title="Users" />} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

// Inline placeholder for unbuilt pages
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 16, background: '#f8fafc'
    }}>
      <div style={{ fontSize: 48 }}>🚧</div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>{title}</h2>
      <p style={{ color: '#64748b', fontSize: 14 }}>This section is coming in a future task.</p>
      <a href="/dashboard" style={{ color: '#4f46e5', fontSize: 14, fontWeight: 500 }}>
        ← Back to Dashboard
      </a>
    </div>
  );
}

export default App;
