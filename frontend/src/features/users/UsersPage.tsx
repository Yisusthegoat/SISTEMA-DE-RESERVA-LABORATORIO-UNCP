import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, errorMessage } from "../../services/api";
import { useAuth } from "../auth/AuthContext";
import type { Role, User } from "../auth/types";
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
  Pagination,
  SearchInput,
  Select,
  StatusBadge,
} from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";

interface UserPage {
  items: User[];
  total: number;
  page: number;
  limit: number;
}
const schema = z.object({
  firstName: z.string().trim().min(1, "Ingrese sus nombres.").max(100),
  lastName: z.string().trim().min(1, "Ingrese sus apellidos.").max(100),
  email: z.string().trim().email("Ingrese un correo válido."),
  studentCode: z.string().max(50),
  password: z.string().max(128),
});
type Values = z.infer<typeof schema>;
function UserForm({ user, onDone }: { user: User | null; onDone: () => void }) {
  const query = useQueryClient();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      email: user?.email ?? "",
      studentCode: user?.studentCode ?? "",
      password: "",
    },
  });
  return (
    <form
      className="form-stack"
      onSubmit={handleSubmit(async (values) => {
        setMessage("");
        if (!user && values.password.length < 12) {
          setMessage("La contraseña debe tener al menos 12 caracteres.");
          return;
        }
        try {
          const fields = {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            studentCode: values.studentCode || null,
          };
          if (user) await api.patch(`/users/${user.id}`, fields);
          else
            await api.post("/users", {
              ...fields,
              studentCode: values.studentCode || undefined,
              password: values.password,
            });
          await query.invalidateQueries({ queryKey: ["users"] });
          onDone();
        } catch (error) {
          setMessage(errorMessage(error));
        }
      })}
    >
      {message && <ErrorState message={message} />}{" "}
      {(["firstName", "lastName", "email", "studentCode"] as const).map(
        (field, i) => (
          <div className="form-field" key={field}>
            <label htmlFor={field}>
              {
                [
                  "Nombres",
                  "Apellidos",
                  "Correo electrónico",
                  "Código de estudiante (opcional)",
                ][i]
              }
            </label>
            <Input
              id={field}
              type={field === "email" ? "email" : "text"}
              aria-invalid={!!errors[field]}
              {...register(field)}
            />
            {errors[field] && (
              <span className="error-text" role="alert">
                {errors[field]?.message}
              </span>
            )}
          </div>
        ),
      )}
      {!user && (
        <div className="form-field">
          <label htmlFor="user-password">Contraseña inicial</label>
          <Input
            id="user-password"
            type="password"
            autoComplete="new-password"
            {...register("password")}
          />
          <span className="caption">
            La cuenta se crea con el rol estudiante. Los roles pueden asignarse
            después.
          </span>
        </div>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Guardando..." : "Guardar"}
      </Button>
    </form>
  );
}
function RolesForm({ user, onDone }: { user: User; onDone: () => void }) {
  const query = useQueryClient();
  const [selected, setSelected] = useState(
    user.roles.map((item) => item.role.id),
  );
  const [message, setMessage] = useState("");
  const roles = useQuery({
    queryKey: ["roles"],
    queryFn: async () => (await api.get<Role[]>("/roles")).data,
  });
  const mutation = useMutation({
    mutationFn: async () =>
      api.put(`/users/${user.id}/roles`, { roleIds: selected }),
    onSuccess: async () => {
      await query.invalidateQueries({ queryKey: ["users"] });
      onDone();
    },
    onError: (error) => setMessage(errorMessage(error)),
  });
  return (
    <div className="form-stack">
      {message && <ErrorState message={message} />}
      <p>Seleccione roles activos para {user.firstName}.</p>
      {roles.isLoading && <LoadingState />}
      {roles.isError && <ErrorState message={errorMessage(roles.error)} />}
      {roles.data
        ?.filter((role) => role.isActive)
        .map((role) => (
          <label className="check-row" key={role.id}>
            <input
              type="checkbox"
              checked={selected.includes(role.id)}
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? [...selected, role.id]
                    : selected.filter((id) => id !== role.id),
                )
              }
            />
            {role.name} ({role.code})
          </label>
        ))}
      <Button
        disabled={!selected.length || mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        Guardar roles
      </Button>
    </div>
  );
}
export function UsersPage() {
  const { hasPermission, hasRole, user: current, reloadProfile } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);
  const [rolesUser, setRolesUser] = useState<User | null>(null);
  const [statusUser, setStatusUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const users = useQuery({
    queryKey: ["users", search, active, page],
    queryFn: async () =>
      (
        await api.get<UserPage>("/users", {
          params: {
            search,
            page,
            limit: 10,
            ...(active ? { isActive: active } : {}),
          },
        })
      ).data,
  });
  const changeStatus = useMutation({
    mutationFn: async (user: User) =>
      api.patch(`/users/${user.id}/status`, { isActive: !user.isActive }),
    onSuccess: async () => {
      setStatusUser(null);
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      setStatusUser(null);
      setMessage(errorMessage(error));
    },
  });
  const canRoles =
    hasRole("ADMIN") &&
    hasPermission("roles.manage") &&
    hasPermission("roles.read");
  return (
    <>
      <div className="section-heading">
        <PageHeader
          title="Usuarios"
          description="Gestione las cuentas y sus accesos."
        />
        {hasPermission("users.create") && (
          <Button onClick={() => setCreating(true)}>Nuevo usuario</Button>
        )}
      </div>
      <Card>
        {message && <ErrorState message={message} />}
        <div className="filter-row">
          <SearchInput
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Select
            aria-label="Filtrar por estado"
            value={active}
            onChange={(e) => {
              setActive(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos los estados</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </Select>
        </div>
        {users.isLoading ? (
          <LoadingState />
        ) : users.isError ? (
          <ErrorState message={errorMessage(users.error)} />
        ) : users.data?.items.length ? (
          <>
            <DataTable
              rows={users.data.items}
              keyOf={(u) => u.id}
              columns={[
                {
                  label: "NOMBRE",
                  render: (u) => (
                    <strong>
                      {u.firstName} {u.lastName}
                    </strong>
                  ),
                },
                { label: "CORREO", render: (u) => u.email },
                { label: "CÓDIGO", render: (u) => u.studentCode ?? "—" },
                {
                  label: "ROLES",
                  render: (u) =>
                    u.roles.map((r) => r.role.name).join(", ") || "—",
                },
                {
                  label: "ESTADO",
                  render: (u) => (
                    <StatusBadge
                      status={u.isActive ? "Disponible" : "No disponible"}
                    />
                  ),
                },
                {
                  label: "ACCIONES",
                  render: (u) => (
                    <div className="action-row">
                      {hasPermission("users.update") && (
                        <Button variant="ghost" onClick={() => setEditing(u)}>
                          Editar
                        </Button>
                      )}
                      {canRoles && (
                        <Button variant="ghost" onClick={() => setRolesUser(u)}>
                          Roles
                        </Button>
                      )}
                      {hasPermission(
                        u.isActive ? "users.deactivate" : "users.activate",
                      ) && (
                        <Button
                          variant="ghost"
                          onClick={() => setStatusUser(u)}
                        >
                          {u.isActive ? "Desactivar" : "Activar"}
                        </Button>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <Pagination
              page={page}
              totalPages={Math.max(
                1,
                Math.ceil(users.data.total / users.data.limit),
              )}
              onChange={setPage}
            />
          </>
        ) : (
          <EmptyState message="No se encontraron usuarios." />
        )}
      </Card>
      <Modal
        open={creating || !!editing}
        title={editing ? "Editar usuario" : "Nuevo usuario"}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
      >
        {(creating || editing) && (
          <UserForm
            key={editing?.id ?? "new"}
            user={editing}
            onDone={() => {
              setCreating(false);
              setEditing(null);
            }}
          />
        )}
      </Modal>
      <Modal
        open={!!rolesUser}
        title="Asignar roles"
        onClose={() => setRolesUser(null)}
      >
        {rolesUser && (
          <RolesForm
            user={rolesUser}
            onDone={() => {
              if (rolesUser.id === current?.id) void reloadProfile();
              setRolesUser(null);
            }}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={!!statusUser}
        title={statusUser?.isActive ? "Desactivar usuario" : "Activar usuario"}
        onClose={() => setStatusUser(null)}
        message={statusUser ? `¿Desea ${statusUser.isActive ? 'desactivar' : 'activar'} a ${statusUser.firstName} ${statusUser.lastName}?` : ''}
        pending={changeStatus.isPending}
        onConfirm={() => { if (statusUser) changeStatus.mutate(statusUser); }}
      />
    </>
  );
}
