import { ChevronLeft, Menu } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import { Link } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
export function Navbar({
  current,
  collapsed,
  mobileOpen,
  onToggle,
  onOpen,
}: {
  current: string;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onOpen: () => void;
}) {
  const { user, logout } = useAuth();
  return (
    <div className="topbar">
      <button
        className="icon-button desktop-toggle"
        aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
        aria-controls="main-sidebar"
        aria-expanded={!collapsed}
        onClick={onToggle}
      >
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <button
        className="icon-button mobile-toggle"
        aria-label="Abrir menú"
        aria-controls="main-sidebar"
        aria-expanded={mobileOpen}
        onClick={onOpen}
      >
        <Menu size={20} aria-hidden="true" />
      </button>
      <Breadcrumb current={current} />
      <div className="top-right">
        <details className="account-menu">
          <summary>
            <span className="top-label">
              {user?.firstName} {user?.lastName}
            </span>
            <span className="avatar light" aria-hidden="true">
              {user?.firstName?.charAt(0)}
            </span>
          </summary>
          <div className="account-panel">
            <strong>
              {user?.firstName} {user?.lastName}
            </strong>
            <p className="caption">
              {user?.roles.map((item) => item.role.name).join(", ")}
            </p>
            <Link to="/perfil">Mi perfil y contraseña</Link>
            <button onClick={() => void logout().catch(() => undefined)}>
              Cerrar sesión
            </button>
          </div>
        </details>
      </div>
    </div>
  );
}
