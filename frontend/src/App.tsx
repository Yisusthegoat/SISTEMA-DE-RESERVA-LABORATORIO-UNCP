import { Route, Routes } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { Dashboard } from "./features/dashboard/Dashboard";
import { Pending } from "./features/pending/Pending";
import { Login } from "./features/auth/Login";
import { ProfilePage } from "./features/auth/ProfilePage";
import { UsersPage } from "./features/users/UsersPage";
import { RolesPage } from "./features/roles/RolesPage";
import { PermissionsPage } from "./features/permissions/PermissionsPage";
import { LaboratoriesPage } from "./features/laboratories/LaboratoriesPage";
import { ReservationsPage } from "./features/reservations/ReservationsPage";
import { ResourcesPage } from "./features/resources/ResourcesPage";
import { InventoryPage } from "./features/resources/InventoryPage";
import { LoansPage } from "./features/loans/LoansPage";
import { ReportsPage } from "./features/reports/ReportsPage";
import { AuditPage } from "./features/audit/AuditPage";
import { Card, EmptyState } from "./components/ui";
import { ProtectedRoute, PublicRoute, PermissionGuard } from "./routes/guards";
import { items } from "./routes/navigation";
function Layout() {
  return (
    <MainLayout>
      <Routes>
        <Route
          path="/"
          element={<PermissionGuard permissions={["dashboard.read"]} />}
        >
          <Route index element={<Dashboard />} />
        </Route>
        <Route element={<PermissionGuard permissions={["users.read"]} />}>
          <Route path="/usuarios" element={<UsersPage />} />
        </Route>
        <Route element={<PermissionGuard permissions={["roles.read"]} />}>
          <Route path="/roles" element={<RolesPage />} />
        </Route>
        <Route element={<PermissionGuard permissions={["permissions.read"]} />}>
          <Route path="/permisos" element={<PermissionsPage />} />
        </Route>
        <Route element={<PermissionGuard permissions={["laboratories.read"]} />}>
          <Route path="/laboratorios" element={<LaboratoriesPage />} />
        </Route>
        <Route element={<PermissionGuard permissions={["reservations.read_own", "reservations.read_all"]} />}>
          <Route path="/reservas" element={<ReservationsPage />} />
        </Route>
        <Route element={<PermissionGuard permissions={["equipment.read"]} />}><Route path="/equipos" element={<ResourcesPage kind="equipment" />} /></Route>
        <Route element={<PermissionGuard permissions={["components.read"]} />}><Route path="/componentes" element={<ResourcesPage kind="components" />} /></Route>
        <Route element={<PermissionGuard permissions={["components.manage"]} />}><Route path="/inventario" element={<InventoryPage />} /></Route>
        <Route element={<PermissionGuard permissions={["loans.read_own", "loans.read_all"]} />}><Route path="/prestamos" element={<LoansPage />} /></Route>
        <Route element={<PermissionGuard permissions={["returns.register"]} />}><Route path="/devoluciones" element={<LoansPage returns />} /></Route>
        <Route element={<PermissionGuard permissions={["reports.read"]} />}><Route path="/reportes" element={<ReportsPage />} /></Route>
        <Route element={<PermissionGuard permissions={["audit.read"]} />}><Route path="/auditoria" element={<AuditPage />} /></Route>
        <Route path="/perfil" element={<ProfilePage />} />
        {items
          .filter(
            (i) => !["/", "/usuarios", "/roles", "/permisos", "/laboratorios", "/reservas", "/equipos", "/componentes", "/inventario", "/prestamos", "/devoluciones", "/reportes", "/auditoria"].includes(i.path),
          )
          .map((i) => (
            <Route
              key={i.path}
              element={<PermissionGuard permissions={i.permissions} />}
            >
              <Route path={i.path} element={<Pending title={i.label} />} />
            </Route>
          ))}
        <Route
          path="*"
          element={
            <Card>
              <EmptyState message="Página no encontrada." />
            </Card>
          }
        />
      </Routes>
    </MainLayout>
  );
}
export function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<Layout />} />
      </Route>
    </Routes>
  );
}
