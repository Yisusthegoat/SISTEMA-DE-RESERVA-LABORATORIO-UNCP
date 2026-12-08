import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { items } from "../../routes/navigation";
import { Sidebar } from "./Sidebar";
import { Navbar } from "./Navbar";
export function MainLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const location = useLocation();
  const current =
    items.find((item) => item.path === location.pathname)?.label ?? "Página";
  return (
    <div className={`app ${collapsed ? "collapsed" : ""}`}>
      <Sidebar open={mobile} onClose={() => setMobile(false)} />
      {mobile && (
        <button
          className="scrim"
          aria-label="Cerrar menú"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="workspace">
        <Navbar
          current={current}
          collapsed={collapsed}
          mobileOpen={mobile}
          onToggle={() => setCollapsed(!collapsed)}
          onOpen={() => setMobile(true)}
        />
        <main>{children}</main>
      </div>
    </div>
  );
}
