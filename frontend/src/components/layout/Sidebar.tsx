import { FlaskConical, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { groups } from "../../routes/navigation";
import { useAuth } from "../../features/auth/AuthContext";
export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { hasPermission } = useAuth();
  return (
    <aside id="main-sidebar" className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-icon">
          <FlaskConical size={20} aria-hidden="true" />
        </div>
        <div className="brand-text">
          <strong>FIS LAB</strong>
          <small>UNCP · Gestión de recursos</small>
        </div>
        <button
          className="mobile-close"
          aria-label="Cerrar menú"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </div>
      <nav aria-label="Navegación principal">
        {groups
          .map((group) => ({
            ...group,
            items: group.items.filter((item) =>
              item.permissions.some(hasPermission),
            ),
          }))
          .filter((group) => group.items.length > 0)
          .map((group) => (
            <div className="nav-group" key={group.title}>
              <div className="nav-heading">{group.title}</div>
              {group.items.map(({ path, label, icon: Icon }) => (
                <NavLink
                  end={path === "/"}
                  key={path}
                  to={path}
                  title={label}
                  onClick={onClose}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
      </nav>
      <div className="sidebar-footer">
        <div className="avatar" aria-hidden="true">
          F
        </div>
        <div className="brand-text">
          <strong>Facultad de Ingeniería</strong>
          <small>de Sistemas · UNCP</small>
        </div>
      </div>
    </aside>
  );
}
