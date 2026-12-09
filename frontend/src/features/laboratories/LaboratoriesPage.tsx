import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Card, ConfirmDialog, DataTable, EmptyState, ErrorState, Input, LoadingState, Modal, Pagination, SearchInput, Select, Textarea } from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
import { errorMessage } from "../../services/api";
import { useAuth } from "../auth/AuthContext";
import { laboratoriesService } from "./service";
import type { Laboratory, LaboratoryInput, LaboratorySchedule } from "./types";

const statusLabels = { ACTIVE: "Activo", MAINTENANCE: "En mantenimiento", INACTIVE: "Inactivo" } as const;
const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const schema = z.object({
  code: z.string().trim().min(1, "Ingrese el código.").max(50),
  name: z.string().trim().min(1, "Ingrese el nombre.").max(100),
  description: z.string().max(500), location: z.string().trim().min(1, "Ingrese la ubicación.").max(200),
  capacity: z.number().int().positive("Ingrese una capacidad positiva."),
  responsible: z.string().trim().min(1, "Ingrese el responsable.").max(200),
  status: z.enum(["ACTIVE", "MAINTENANCE", "INACTIVE"]), observations: z.string().max(1000),
});

function LaboratoryForm({ laboratory, onDone, onCancel }: { laboratory: Laboratory | null; onDone: () => void; onCancel: () => void }) {
  const client = useQueryClient();
  const [candidate, setCandidate] = useState<LaboratoryInput | null>(null);
  const [discard, setDiscard] = useState(false);
  const [message, setMessage] = useState("");
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<LaboratoryInput>({
    resolver: zodResolver(schema), defaultValues: laboratory ?? { code: "", name: "", description: "", location: "", capacity: 1, responsible: "", status: "ACTIVE", observations: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: LaboratoryInput) => laboratoriesService.save(laboratory?.id, values),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["laboratories"] }); onDone(); },
    onError: (error) => { setCandidate(null); setMessage(errorMessage(error)); },
  });
  return <>
    <form className="form-stack" onSubmit={handleSubmit((values) => { setMessage(""); setCandidate(values); })}>
      {message && <ErrorState message={message} />}
      <div className="laboratory-form-grid">
        <label>Código *<Input {...register("code")} />{errors.code && <span className="error-text">{errors.code.message}</span>}</label>
        <label>Nombre *<Input {...register("name")} />{errors.name && <span className="error-text">{errors.name.message}</span>}</label>
        <label>Ubicación *<Input {...register("location")} />{errors.location && <span className="error-text">{errors.location.message}</span>}</label>
        <label>Capacidad *<Input type="number" min="1" {...register("capacity", { valueAsNumber: true })} />{errors.capacity && <span className="error-text">{errors.capacity.message}</span>}</label>
        <label>Responsable *<Input {...register("responsible")} />{errors.responsible && <span className="error-text">{errors.responsible.message}</span>}</label>
        <label>Estado<Select {...register("status")}><option value="ACTIVE">Activo</option><option value="MAINTENANCE">En mantenimiento</option><option value="INACTIVE">Inactivo</option></Select></label>
        <label>Descripción<Textarea {...register("description")} /></label>
        <label>Observaciones<Textarea {...register("observations")} /></label>
      </div>
      <p className="caption">El cambio a mantenimiento no cancela las reservas existentes.</p>
      <div className="modal-footer"><Button variant="outline" onClick={() => isDirty ? setDiscard(true) : onCancel()}>Cancelar</Button><Button type="submit" disabled={mutation.isPending}>Guardar cambios</Button></div>
    </form>
    <ConfirmDialog open={!!candidate} title="Confirmar cambios" message="¿Está seguro de que desea guardar los cambios realizados?" confirmLabel="Sí, guardar cambios" pending={mutation.isPending} onClose={() => setCandidate(null)} onConfirm={() => { if (candidate && !mutation.isPending) mutation.mutate(candidate); }} />
    <ConfirmDialog open={discard} title="Descartar cambios" message="¿Desea cerrar el formulario y descartar los cambios?" confirmLabel="Descartar" onClose={() => setDiscard(false)} onConfirm={onCancel} />
  </>;
}

type ScheduleInput = Omit<LaboratorySchedule, "id">;
function Schedules({ laboratory }: { laboratory: Laboratory }) {
  const client = useQueryClient();
  const [schedules, setSchedules] = useState<ScheduleInput[]>(laboratory.schedules.map(({ weekday, startTime, endTime }) => ({ weekday, startTime, endTime })));
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const mutation = useMutation({ mutationFn: () => laboratoriesService.schedules(laboratory.id, schedules), onSuccess: async () => { await client.invalidateQueries({ queryKey: ["laboratories"] }); setConfirming(false); setMessage("Horarios guardados correctamente."); }, onError: (error) => { setConfirming(false); setMessage(errorMessage(error)); } });
  function update(index: number, value: ScheduleInput) { setSchedules((current) => current.map((item, i) => i === index ? value : item)); }
  function validate() {
    if (schedules.some((s) => !s.startTime || !s.endTime || s.startTime >= s.endTime || schedules.some((other, i) => other !== s && i !== schedules.indexOf(s) && other.weekday === s.weekday && s.startTime < other.endTime && other.startTime < s.endTime))) { setMessage("Revise los horarios: el inicio debe ser anterior al fin y no deben superponerse."); return; }
    setMessage(""); setConfirming(true);
  }
  return <div className="form-stack"><h3>Horarios habilitados</h3><p className="caption">Los horarios se expresan en la hora de Lima.</p>{message && <p role="status">{message}</p>}
    {schedules.map((schedule, index) => <div className="schedule-row" key={index}>
      <Select aria-label={`Día del horario ${index + 1}`} value={schedule.weekday} onChange={(e) => update(index, { ...schedule, weekday: Number(e.target.value) })}>{days.map((day, value) => <option key={day} value={value}>{day}</option>)}</Select>
      <Input aria-label={`Inicio del horario ${index + 1}`} type="time" value={schedule.startTime} onChange={(e) => update(index, { ...schedule, startTime: e.target.value })} />
      <Input aria-label={`Fin del horario ${index + 1}`} type="time" value={schedule.endTime} onChange={(e) => update(index, { ...schedule, endTime: e.target.value })} />
      <Button variant="outline" onClick={() => setSchedules((current) => current.filter((_, i) => i !== index))}>Quitar</Button>
    </div>)}
    <div className="action-row"><Button variant="outline" onClick={() => setSchedules([...schedules, { weekday: 1, startTime: "08:00", endTime: "12:00" }])}>Agregar horario</Button><Button onClick={validate} disabled={mutation.isPending}>Guardar horarios</Button></div>
    <ConfirmDialog open={confirming} title="Confirmar horarios" message="¿Desea guardar los horarios habilitados?" pending={mutation.isPending} onClose={() => setConfirming(false)} onConfirm={() => { if (!mutation.isPending) mutation.mutate(); }} />
  </div>;
}

function LaboratoryDetail({ laboratory, canManage }: { laboratory: Laboratory; canManage: boolean }) {
  const [date, setDate] = useState("");
  const availability = useQuery({ queryKey: ["laboratories", laboratory.id, "availability", date], queryFn: () => laboratoriesService.availability(laboratory.id, date), enabled: !!date });
  return <div className="form-stack"><p>{laboratory.description || "Sin descripción."}</p><p><strong>Ubicación:</strong> {laboratory.location} · <strong>Capacidad:</strong> {laboratory.capacity}</p><p><strong>Responsable:</strong> {laboratory.responsible} · <strong>Estado:</strong> {statusLabels[laboratory.status]}</p><p><strong>Observaciones:</strong> {laboratory.observations || "Ninguna"}</p>
    <label>Consultar disponibilidad<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
    {availability.isFetching && <LoadingState />}{availability.isError && <ErrorState message={errorMessage(availability.error)} />}
    {availability.data && (availability.data.intervals.length ? <ul>{availability.data.intervals.map((interval) => <li key={`${interval.startTime}-${interval.endTime}`}>{interval.startTime}–{interval.endTime}</li>)}</ul> : <EmptyState message="No hay horarios disponibles para esta fecha." />)}
    {canManage && <Schedules laboratory={laboratory} />}
  </div>;
}

export function LaboratoriesPage() {
  const { hasPermission } = useAuth();
  const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Laboratory | null>(null); const [creating, setCreating] = useState(false); const [detail, setDetail] = useState<Laboratory | null>(null);
  const query = useQuery({ queryKey: ["laboratories", search, status, page], queryFn: () => laboratoriesService.list({ search, status, page, limit: 10 }) });
  const canManage = hasPermission("laboratories.manage");
  function closeForm() { setEditing(null); setCreating(false); }
  return <><div className="section-heading"><PageHeader title="Laboratorios" description="Consulte y gestione los espacios y sus horarios." />{canManage && <Button onClick={() => setCreating(true)}>Nuevo laboratorio</Button>}</div>
    <Card><div className="filter-row"><SearchInput value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /><Select aria-label="Filtrar por estado" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">Todos los estados</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select></div>
      {query.isLoading ? <LoadingState /> : query.isError ? <ErrorState message={errorMessage(query.error)} /> : query.data?.items.length ? <><DataTable rows={query.data.items} keyOf={(item) => item.id} columns={[{ label: "CÓDIGO", render: (item) => item.code }, { label: "LABORATORIO", render: (item) => <strong>{item.name}</strong> }, { label: "UBICACIÓN", render: (item) => item.location }, { label: "CAPACIDAD", render: (item) => item.capacity }, { label: "ESTADO", render: (item) => statusLabels[item.status] }, { label: "ACCIONES", render: (item) => <div className="action-row"><Button variant="ghost" onClick={() => setDetail(item)}>Detalle</Button>{canManage && <Button variant="ghost" onClick={() => setEditing(item)}>Editar</Button>}</div> }]} /><p className="caption">{query.data.total} registros</p><Pagination page={page} totalPages={Math.max(1, Math.ceil(query.data.total / query.data.limit))} onChange={setPage} /></> : <EmptyState message="No se encontraron laboratorios." />}
    </Card>
    <Modal open={creating || !!editing} title={editing ? "Editar laboratorio" : "Nuevo laboratorio"} size="lg" onClose={closeForm}>{(creating || editing) && <LaboratoryForm key={editing?.id ?? "new"} laboratory={editing} onDone={closeForm} onCancel={closeForm} />}</Modal>
    <Modal open={!!detail} title="Detalle del laboratorio" size="lg" onClose={() => setDetail(null)}>{detail && <LaboratoryDetail key={detail.id} laboratory={detail} canManage={canManage} />}</Modal>
  </>;
}
