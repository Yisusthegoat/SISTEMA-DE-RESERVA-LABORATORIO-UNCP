import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
}) {
  return (
    <button
      type={type}
      className={`button ${variant} ${className}`}
      {...props}
    />
  );
}
export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="field" {...props} />;
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="field" {...props} />;
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="field" {...props} />;
}
export function Checkbox(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="checkbox" {...props} />;
}
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={`card ${className}`}>{children}</section>;
}
export type Status =
  | "Pendiente"
  | "Aprobado"
  | "Rechazado"
  | "Disponible"
  | "No disponible"
  | "En proceso"
  | "Finalizado"
  | "Cancelado";
export function StatusBadge({ status }: { status: Status }) {
  const kind = ["Aprobado", "Disponible", "Finalizado"].includes(status)
    ? "success"
    : ["Rechazado", "No disponible", "Cancelado"].includes(status)
      ? "error"
      : "warning";
  return <span className={`badge ${kind}`}>{status}</span>;
}
export function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <Card>
      <div className="stat-icon">{icon}</div>
      <p className="muted">{label}</p>
      <strong className="stat-value">{value}</strong>
      <p className="caption">Dato de demostración</p>
    </Card>
  );
}
export function LoadingState() {
  return (
    <p role="status" className="muted">
      Cargando...
    </p>
  );
}
export function EmptyState({ message }: { message: string }) {
  return <div className="empty">{message}</div>;
}
export function ErrorState({ message }: { message: string }) {
  return (
    <p role="alert" className="error-text">
      {message}
    </p>
  );
}
export function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input
      type="search"
      aria-label="Buscar"
      placeholder="Buscar..."
      {...props}
    />
  );
}
export function DataTable<T>({
  columns,
  rows,
  keyOf,
}: {
  columns: { label: string; render: (row: T) => ReactNode }[];
  rows: T[];
  keyOf: (row: T) => string;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.label}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={keyOf(row)}>
              {columns.map((c) => (
                <td key={c.label}>{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav aria-label="Paginación" className="pagination">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Anterior
      </Button>
      <span>
        Página {page} de {totalPages}
      </span>
      <Button
        variant="outline"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Siguiente
      </Button>
    </nav>
  );
}
export function Modal({
  open,
  title,
  onClose,
  children,
  size = "md",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialog.showModal();
    return () => {
      dialog.close();
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);
  return (
    <dialog
      ref={dialogRef}
      className={`modal modal-${size}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="modal-header">
        <h2 id={titleId}>{title}</h2>
        <Button variant="ghost" aria-label="Cerrar diálogo" onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </Button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
export function ConfirmDialog({
  open,
  title,
  onClose,
  onConfirm,
  message = "¿Desea continuar?",
  pending = false,
  confirmLabel = "Confirmar",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
  pending?: boolean;
  confirmLabel?: string;
}) {
  return (
    <Modal open={open} title={title} size="sm" onClose={() => { if (!pending) onClose(); }}>
      <p>{message}</p>
      <div className="modal-footer">
        <Button variant="outline" disabled={pending} onClick={onClose}>Cancelar</Button>
        <Button disabled={pending} onClick={onConfirm}>
          {pending ? "Guardando..." : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
