import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, DataTable, EmptyState, ErrorState, LoadingState, Pagination, SearchInput } from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
import { api, errorMessage } from "../../services/api";
import type { Page } from "../resources/types";
interface AuditEvent { id: string; action: string; entity: string; entityId: string; createdAt: string; actor: { firstName: string; lastName: string } | null; description: string }
export function AuditPage() {
  const [search, setSearch] = useState(""); const [page, setPage] = useState(1);
  const events = useQuery({ queryKey: ["audit", search, page], queryFn: async () => (await api.get<Page<AuditEvent>>("/audit", { params: { search, page, limit: 20 } })).data });
  return <><PageHeader title="Auditoría" description="Consulte las operaciones registradas." /><Card><SearchInput value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />{events.isLoading ? <LoadingState /> : events.isError ? <ErrorState message={errorMessage(events.error)} /> : events.data?.items.length ? <><DataTable rows={events.data.items} keyOf={(row) => row.id} columns={[{ label: "FECHA", render: (row) => new Date(row.createdAt).toLocaleString("es-PE", { timeZone: "America/Lima" }) }, { label: "RESPONSABLE", render: (row) => row.actor ? `${row.actor.firstName} ${row.actor.lastName}` : "Sistema" }, { label: "ACCIÓN", render: (row) => row.action }, { label: "ENTIDAD", render: (row) => `${row.entity} · ${row.entityId}` }, { label: "DESCRIPCIÓN", render: (row) => row.description }]} /><Pagination page={page} totalPages={Math.max(1, Math.ceil(events.data.total / events.data.limit))} onChange={setPage} /></> : <EmptyState message="No hay eventos registrados." />}</Card></>;
}
