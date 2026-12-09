import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { isAdminRole } from '../lib/adminTopics';

/**
 * Role gate for the administration pages. Authentication itself is handled by
 * `ProtectedRoute`; this only refuses non-admin roles, and the API enforces the
 * same rule on every `/topics/admin/*` request.
 */
export const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdminRole(role)) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};
