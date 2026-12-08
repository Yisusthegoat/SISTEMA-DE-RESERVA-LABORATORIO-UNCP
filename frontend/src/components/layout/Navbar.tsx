import { ChevronLeft, Menu } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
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
        <span className="top-label">Sistema de gestión</span>
        <div className="avatar light" aria-hidden="true">
          F
        </div>
      </div>
    </div>
  );
}
