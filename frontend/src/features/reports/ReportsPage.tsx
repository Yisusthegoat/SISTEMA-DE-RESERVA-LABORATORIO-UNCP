import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, DataTable, EmptyState, ErrorState, Input, LoadingState, Pagination, Select } from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
import { api, errorMessage } from "../../services/api";

type ReportType = "reservations" | "loans" | "returns" | "inventory" | "overdue" | "low-stock" | "utilization";
type Cell = string | number | null;
interface Report { columns: { key: string; label: string }[]; items: { id: string; values: Record<string, Cell> }[]; total: number; page: number; limit: number }
const labels: Record<ReportType, string> = { reservations: "Reservas", loans: "Préstamos", returns: "Devoluciones", inventory: "Inventario", overdue: "Préstamos vencidos", "low-stock": "Stock bajo", utilization: "Utilización de laboratorios" };
export function ReportsPage() {
  const [type, setType] = useState<ReportType>("reservations"); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1); const [downloadError, setDownloadError] = useState("");
  const params = { from, to, status, page, limit: 20 };
  const report = useQuery({ queryKey: ["reports", type, from, to, status, page], queryFn: async () => (await api.get<Report>(`/reports/${type}`, { params })).data, enabled: !from || !to || from <= to });
  async function download() { try { setDownloadError(""); const response = await api.get<Blob>(`/reports/${type}/csv`, { params: { from, to, status }, responseType: "blob" }); const url = URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.download = `reporte-${type}.csv`; link.click(); URL.revokeObjectURL(url); } catch (error) { setDownloadError(errorMessage(error)); } }
  return <><div className="section-heading"><PageHeader title="Reportes" description="Consulte información registrada y exporte los resultados filtrados." /><Button variant="outline" onClick={() => void download()} disabled={!!from && !!to && from > to}>Exportar CSV</Button></div><Card><div className="filter-row"><Select aria-label="Tipo de reporte" value={type} onChange={(e) => { setType(e.target.value as ReportType); setPage(1); }}>{Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</Select><label>Desde<Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} /></label><label>Hasta<Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} /></label><label>Estado<Input value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} /></label></div>{from && to && from > to && <ErrorState message="La fecha inicial no puede ser posterior a la final." />}{downloadError && <ErrorState message={downloadError} />}
  {report.isLoading ? <LoadingState /> : report.isError ? <ErrorState message={errorMessage(report.error)} /> : report.data?.items.length ? <><DataTable rows={report.data.items} keyOf={(row) => row.id} columns={report.data.columns.map((column) => ({ label: column.label, render: (row) => row.values[column.key] ?? "—" }))} /><p className="caption">{report.data.total} registros</p><Pagination page={page} totalPages={Math.max(1, Math.ceil(report.data.total / report.data.limit))} onChange={setPage} /></> : <EmptyState message="No hay resultados para estos filtros." />}</Card></>;
}
