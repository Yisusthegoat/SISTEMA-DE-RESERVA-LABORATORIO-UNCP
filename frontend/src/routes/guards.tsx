import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import { LoadingState, Card, EmptyState } from "../components/ui";
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingState />;
  return user ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location.pathname }} />
  );
}
export function PublicRoute() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState />;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
export function PermissionGuard({ permissions }: { permissions: string[] }) {
  const { hasPermission } = useAuth();
  return permissions.some(hasPermission) ? (
    <Outlet />
  ) : (
    <Card>
      <EmptyState message="Acceso denegado. No tiene permisos para esta sección." />
    </Card>
  );
}
