import {
  Blocks,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardList,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  Monitor,
  PackageCheck,
  ShieldCheck,
  Users,
  Boxes,
  History,
} from "lucide-react";
export const groups = [
  {
    title: "GENERAL",
    items: [
      {
        path: "/",
        label: "Dashboard",
        icon: LayoutDashboard,
        permissions: ["dashboard.read"],
      },
    ],
  },
  {
    title: "GESTIÓN DE RECURSOS",
    items: [
      {
        path: "/laboratorios",
        label: "Laboratorios",
        icon: FlaskConical,
        permissions: ["laboratories.read"],
      },
      {
        path: "/equipos",
        label: "Equipos",
        icon: Monitor,
        permissions: ["equipment.read"],
      },
      {
        path: "/componentes",
        label: "Componentes electrónicos",
        icon: Blocks,
        permissions: ["components.read"],
      },
      { path: "/inventario", label: "Inventario", icon: Boxes, permissions: ["components.manage"] },
    ],
  },
  {
    title: "OPERACIONES",
    items: [
      {
        path: "/reservas",
        label: "Reservas",
        icon: CalendarDays,
        permissions: ["reservations.read_own", "reservations.read_all"],
      },
      {
        path: "/prestamos",
        label: "Préstamos",
        icon: ClipboardList,
        permissions: ["loans.read_own", "loans.read_all"],
      },
      {
        path: "/devoluciones",
        label: "Devoluciones",
        icon: PackageCheck,
        permissions: ["returns.register"],
      },
    ],
  },
  {
    title: "ADMINISTRACIÓN",
    items: [
      {
        path: "/usuarios",
        label: "Usuarios",
        icon: Users,
        permissions: ["users.read"],
      },
      {
        path: "/roles",
        label: "Roles y permisos",
        icon: ShieldCheck,
        permissions: ["roles.read"],
      },
      {
        path: "/permisos",
        label: "Permisos",
        icon: KeyRound,
        permissions: ["permissions.read"],
      },
      {
        path: "/reportes",
        label: "Reportes",
        icon: ChartNoAxesColumn,
        permissions: ["reports.read"],
      },
      { path: "/auditoria", label: "Auditoría", icon: History, permissions: ["audit.read"] },
    ],
  },
];
export const items = groups.flatMap((g) => g.items);
