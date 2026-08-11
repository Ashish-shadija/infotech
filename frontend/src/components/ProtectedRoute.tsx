import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, type UserRole } from '../lib/AuthContext';

interface Props {
  children: React.ReactNode;
  /** Optional: restrict to specific roles. If omitted, any authenticated user passes. */
  roles?: UserRole[];
}

/**
 * Wraps a route and redirects to /login if the user is not authenticated.
 * Optionally restricts by role and renders a 403 page if the role doesn't match.
 */
export default function ProtectedRoute({ children, roles }: Props) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{
        height: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#f8fafc',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          border: '3px solid #e0e7ff', borderTopColor: '#4f46e5',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Preserve the intended destination for redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return (
      <div style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 16, background: '#f8fafc',
      }}>
        <div style={{ fontSize: 56 }}>🔒</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Access Denied</h2>
        <p style={{ color: '#64748b', fontSize: 14, textAlign: 'center', maxWidth: 320 }}>
          Your role (<strong>{user.role}</strong>) does not have permission to access this page.
        </p>
        <a href="/dashboard" style={{
          color: '#4f46e5', fontSize: 14, fontWeight: 500,
          padding: '10px 20px', border: '1.5px solid #4f46e5', borderRadius: 6,
        }}>← Back to Dashboard</a>
      </div>
    );
  }

  return <>{children}</>;
}
