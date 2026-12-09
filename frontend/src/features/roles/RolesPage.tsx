import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "../../services/api";
import { useAuth } from "../auth/AuthContext";
import type { Permission, Role } from "../auth/types";
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Modal,
  StatusBadge,
  Textarea,
} from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
const names: Record<string, string> = {
  dashboard: "Dashboard",
  users: "Usuarios",
  roles: "Roles",
  permissions: "Permisos",
  laboratories: "Laboratorios",
  equipment: "Equipos",
  components: "Componentes",
  reservations: "Reservas",
  loans: "Préstamos",
  returns: "Devoluciones",
  reports: "Reportes",
};
const actions: Record<string, string> = {
  read: "Consultar",
  create: "Crear",
  update: "Editar",
  activate: "Activar",
  deactivate: "Desactivar",
  manage: "Gestionar",
  read_own: "Consultar propios",
  read_all: "Consultar todos",
  cancel_own: "Cancelar propios",
  approve: "Aprobar",
  reject: "Rechazar",
  deliver: "Entregar",
  register: "Registrar",
};
function PermissionPicker({
  role,
  onDone,
}: {
  role: Role;
  onDone: () => void;
}) {
  const query = useQueryClient();
  const [selected, setSelected] = useState(
    role.permissions.map((p) => p.permissionId),
  );
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [confirming, setConfirming] = useState(false);
  const permissions = useQuery({
    queryKey: ["permissions"],
    queryFn: async () => (await api.get<Permission[]>("/permissions")).data,
  });
  const mutation = useMutation({
    mutationFn: () =>
      api.put(`/roles/${role.id}/permissions`, { permissionIds: selected }),
    onSuccess: async () => {
      await query.invalidateQueries({ queryKey: ["roles"] });
      onDone();
    },
    onError: (error) => { setConfirming(false); setMessage(errorMessage(error)); },
  });
  const visible = (permissions.data ?? []).filter((p) =>
    `${p.name} ${p.code} ${p.description} ${names[p.module] ?? p.module}`
      .toLocaleLowerCase("es").includes(search.toLocaleLowerCase("es").trim()),
  );
  const modules = [...new Set(visible.map((p) => p.module))];
  return (
    <div className="form-stack">
      {message && <ErrorState message={message} />}
      <p>Seleccione los permisos para {role.name}.</p>
      <label htmlFor="permission-search">Buscar permisos</label>
      <Input id="permission-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      <p className="caption">{selected.length} permisos seleccionados</p>
      {permissions.isLoading && <LoadingState />}
      {permissions.isError && (
        <ErrorState message={errorMessage(permissions.error)} />
      )}
      <div className="permissions-list">
        {modules.map((module) => {
          const list =
            visible.filter((p) => p.module === module);
          const all = list.every((p) => selected.includes(p.id));
          return (
            <fieldset key={module}>
              <legend>{names[module] ?? module}</legend>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={all}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...new Set([...selected, ...list.map((p) => p.id)])]
                        : selected.filter(
                            (id) => !list.some((p) => p.id === id),
                          ),
                    )
                  }
                />{" "}
                Seleccionar permisos visibles del módulo
              </label>
              {list.map((p) => (
                <label className="check-row" key={p.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(p.id)}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...selected, p.id]
                          : selected.filter((id) => id !== p.id),
                      )
                    }
                  />
                  <span>
                    {actions[p.code.split(".")[1]] ?? p.name}{" "}
                    <small className="caption">({p.code})</small>
                    <small className="permission-description">{p.description}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          );
        })}
      </div>
      <Button disabled={mutation.isPending || permissions.isLoading || permissions.isError} onClick={() => setConfirming(true)}>
        Guardar permisos
      </Button>
      <ConfirmDialog open={confirming} title="Confirmar permisos" message="¿Está seguro de que desea modificar los permisos de este rol?" confirmLabel="Guardar permisos" pending={mutation.isPending} onClose={() => setConfirming(false)} onConfirm={() => { if (!mutation.isPending) mutation.mutate(); }} />
    </div>
  );
}
function RoleForm({ role, onDone }: { role: Role | null; onDone: () => void }) {
  const query = useQueryClient();
  const [name, setName] = useState(role?.name ?? "");
  const [code, setCode] = useState(role?.code ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [active, setActive] = useState(role?.isActive ?? true);
  const [message, setMessage] = useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      if (role)
        await api.patch(`/roles/${role.id}`, {
          name,
          description,
          isActive: active,
        });
      else await api.post("/roles", { name, code, description });
    },
    onSuccess: async () => {
      await query.invalidateQueries({ queryKey: ["roles"] });
      onDone();
    },
    onError: (error) => setMessage(errorMessage(error)),
  });
  return (
    <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || (!role && !/^[A-Z][A-Z0-9_]{1,49}$/.test(code))) {
          setMessage("Ingrese un nombre y un código válido en mayúsculas.");
          return;
        }
        mutation.mutate();
      }}
    >
      {message && <ErrorState message={message} />}
      <label htmlFor="role-name">Nombre</label>
      <Input
        id="role-name"
        value={name}
        maxLength={100}
        onChange={(e) => setName(e.target.value)}
      />
      <label htmlFor="role-code">Código</label>
      <Input
        id="role-code"
        value={code}
        maxLength={50}
        disabled={!!role}
        onChange={(e) => setCode(e.target.value)}
      />
      <label htmlFor="role-description">Descripción</label>
      <Textarea
        id="role-description"
        value={description}
        maxLength={500}
        onChange={(e) => setDescription(e.target.value)}
      />
      {role && (
        <label className="check-row">
          <input
            type="checkbox"
            checked={active}
            disabled={role.code === "ADMIN"}
            onChange={(e) => setActive(e.target.checked)}
          />{" "}
          Rol activo
        </label>
      )}
      <Button type="submit" disabled={mutation.isPending}>
        Guardar
      </Button>
    </form>
  );
}
export function RolesPage() {
  const { hasPermission, hasRole } = useAuth();
  const [role, setRole] = useState<Role | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [permissionRole, setPermissionRole] = useState<Role | null>(null);
  const roles = useQuery({
    queryKey: ["roles"],
    queryFn: async () => (await api.get<Role[]>("/roles")).data,
  });
  const canManage = hasRole("ADMIN") && hasPermission("roles.manage");
  const canPermissions =
    hasRole("ADMIN") &&
    hasPermission("permissions.manage") &&
    hasPermission("permissions.read");
  return (
    <>
      <div className="section-heading">
        <PageHeader
          title="Roles y permisos"
          description="Consulte los roles y sus permisos asociados."
        />
        {canManage && (
          <Button onClick={() => setCreating(true)}>Nuevo rol</Button>
        )}
      </div>
      <Card>
        {roles.isLoading ? (
          <LoadingState />
        ) : roles.isError ? (
          <ErrorState message={errorMessage(roles.error)} />
        ) : roles.data?.length ? (
          <DataTable
            rows={roles.data}
            keyOf={(r) => r.id}
            columns={[
              { label: "ROL", render: (r) => <strong>{r.name}</strong> },
              { label: "CÓDIGO", render: (r) => r.code },
              { label: "DESCRIPCIÓN", render: (r) => r.description },
              {
                label: "ESTADO",
                render: (r) => (
                  <StatusBadge
                    status={r.isActive ? "Disponible" : "No disponible"}
                  />
                ),
              },
              { label: "PERMISOS", render: (r) => r.permissions.length },
              {
                label: "ACCIONES",
                render: (r) => (
                  <div className="action-row">
                    {canManage && (
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setRole(r);
                          setEditing(true);
                        }}
                      >
                        Editar
                      </Button>
                    )}
                    {canPermissions && r.code !== "ADMIN" && (
                      <Button
                        variant="ghost"
                        onClick={() => setPermissionRole(r)}
                      >
                        Permisos
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        ) : (
          <EmptyState message="No hay roles registrados." />
        )}
      </Card>
      <Modal
        open={creating || editing}
        title={editing ? "Editar rol" : "Nuevo rol"}
        onClose={() => {
          setCreating(false);
          setEditing(false);
          setRole(null);
        }}
      >
        {(creating || editing) && (
          <RoleForm
            key={role?.id ?? "new"}
            role={role}
            onDone={() => {
              setCreating(false);
              setEditing(false);
              setRole(null);
            }}
          />
        )}
      </Modal>
      <Modal
        open={!!permissionRole}
        title="Asignar permisos"
        size="xl"
        onClose={() => setPermissionRole(null)}
      >
        {permissionRole && (
          <PermissionPicker
            role={permissionRole}
            onDone={() => setPermissionRole(null)}
          />
        )}
      </Modal>
    </>
  );
}
