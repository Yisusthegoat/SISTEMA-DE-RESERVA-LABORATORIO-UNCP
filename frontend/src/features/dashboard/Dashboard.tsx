import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { Card, ErrorState, LoadingState } from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
import { api, errorMessage, getHealth } from "../../services/api";

interface DashboardData { indicators: { key: string; label: string; value: number }[] }

export function Dashboard() {
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: async () => (await api.get<DashboardData>("/dashboard")).data });
  const health = useQuery({ queryKey: ["health"], queryFn: getHealth, retry: false });
  return <><PageHeader title="Dashboard" description="Resumen de la actividad disponible para su cuenta." />
    {dashboard.isLoading ? <LoadingState /> : dashboard.isError ? <ErrorState message={errorMessage(dashboard.error)} /> : dashboard.data?.indicators.length ? <div className="stats-grid">{dashboard.data.indicators.map((item) => <Card key={item.key}><p className="muted">{item.label}</p><strong className="stat-value">{item.value}</strong></Card>)}</div> : <Card>No hay indicadores disponibles.</Card>}
    <Card><div className="section-heading"><h2>Estado del sistema</h2><Activity size={19} aria-hidden="true" /></div>{health.isLoading ? <LoadingState /> : <p>API y PostgreSQL: {health.isSuccess ? "Disponible" : "No disponible"}</p>}</Card>
  </>;
}
