import {
  Blocks,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardList,
  FlaskConical,
  LayoutDashboard,
  Monitor,
  PackageCheck,
  Settings,
  Users,
} from "lucide-react";
export const groups = [
  {
    title: "GENERAL",
    items: [{ path: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "GESTIÓN DE RECURSOS",
    items: [
      { path: "/laboratorios", label: "Laboratorios", icon: FlaskConical },
      { path: "/equipos", label: "Equipos", icon: Monitor },
      { path: "/componentes", label: "Componentes electrónicos", icon: Blocks },
    ],
  },
  {
    title: "OPERACIONES",
    items: [
      { path: "/reservas", label: "Reservas", icon: CalendarDays },
      { path: "/prestamos", label: "Préstamos", icon: ClipboardList },
      { path: "/devoluciones", label: "Devoluciones", icon: PackageCheck },
    ],
  },
  {
    title: "ADMINISTRACIÓN",
    items: [
      { path: "/usuarios", label: "Usuarios", icon: Users },
      { path: "/reportes", label: "Reportes", icon: ChartNoAxesColumn },
      { path: "/configuracion", label: "Configuración", icon: Settings },
    ],
  },
];
export const items = groups.flatMap((g) => g.items);
