import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  Monitor,
} from "lucide-react";
import { getHealth } from "../../services/api";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  LoadingState,
  Modal,
  SearchInput,
  StatCard,
  StatusBadge,
  type Status,
} from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
const rows: { name: string; type: string; location: string; status: Status }[] =
  [
    {
      name: "Laboratorio de cómputo A",
      type: "Laboratorio",
      location: "Pabellón FIS",
      status: "Disponible",
    },
    {
      name: "Osciloscopio digital",
      type: "Equipo",
      location: "Laboratorio de electrónica",
      status: "En proceso",
    },
    {
      name: "Kit de componentes",
      type: "Componente",
      location: "Almacén",
      status: "Pendiente",
    },
  ];
export function Dashboard() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: getHealth,
    refetchInterval: 30000,
  });
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const filtered = rows.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="welcome">
        <div>
          <div className="eyebrow">PANEL GENERAL</div>
          <PageHeader
            title="Dashboard"
            description="Bienvenido al sistema de gestión de laboratorios y recursos de la FIS."
          />
        </div>
        <Button variant="outline" onClick={() => health.refetch()}>
          <Activity size={16} /> Actualizar estado
        </Button>
      </div>
      <div className="notice">
        <span className="notice-dot" />
        <div>
          <strong>Vista de demostración</strong>
          <p>
            Los indicadores y recursos mostrados son ejemplos; no representan
            datos reales.
          </p>
        </div>
      </div>
      <div className="stats">
        <StatCard
          label="Laboratorios"
          value="04"
          icon={<FlaskConical size={19} />}
        />
        <StatCard label="Equipos" value="24" icon={<Monitor size={19} />} />
        <StatCard
          label="Reservas"
          value="12"
          icon={<CalendarDays size={19} />}
        />
        <StatCard
          label="Préstamos"
          value="08"
          icon={<ClipboardList size={19} />}
        />
      </div>
      <div className="content-grid">
        <Card className="resource-card">
          <div className="section-heading">
            <div>
              <h2>Recursos de ejemplo</h2>
              <p>Vista previa de los recursos del sistema</p>
            </div>
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {filtered.length ? (
            <DataTable
              rows={filtered}
              keyOf={(r) => r.name}
              columns={[
                { label: "RECURSO", render: (r) => <strong>{r.name}</strong> },
                { label: "TIPO", render: (r) => r.type },
                { label: "UBICACIÓN", render: (r) => r.location },
                {
                  label: "ESTADO",
                  render: (r) => <StatusBadge status={r.status} />,
                },
              ]}
            />
          ) : (
            <EmptyState message="No se encontraron ejemplos." />
          )}
          <div className="table-footer">
            <span>Datos de demostración</span>
            <Button variant="ghost" onClick={() => setOpen(true)}>
              Ver detalles <ArrowRight size={15} />
            </Button>
          </div>
        </Card>
        <div className="side-cards">
          <Card>
            <div className="section-heading">
              <div>
                <h2>Estado del sistema</h2>
                <p>Disponibilidad en tiempo real</p>
              </div>
              <Activity size={19} className="muted" />
            </div>
            {health.isLoading ? (
              <LoadingState />
            ) : (
              <>
                <div className="health-row">
                  <span>API y PostgreSQL</span>
                  <span
                    className={`connection ${health.isSuccess ? "online" : "offline"}`}
                  >
                    {health.isSuccess ? "Disponible" : "No disponible"}
                  </span>
                </div>
                <p className="caption">
                  {health.isSuccess
                    ? "La consulta a la base de datos respondió correctamente."
                    : "No se pudo comprobar la conexión. Verifique los servicios."}
                </p>
              </>
            )}
          </Card>
          <Card>
            <h2>Próximos pasos</h2>
            <p className="muted card-description">
              Los módulos de gestión se habilitarán en las siguientes fases del
              proyecto.
            </p>
            <NavLink className="text-link" to="/laboratorios">
              Explorar módulos <ArrowRight size={15} />
            </NavLink>
          </Card>
        </div>
      </div>
      <Modal
        open={open}
        title="Datos de demostración"
        onClose={() => setOpen(false)}
      >
        <p>
          Estos recursos son ejemplos visuales y no están registrados en la base
          de datos.
        </p>
      </Modal>
    </>
  );
}
