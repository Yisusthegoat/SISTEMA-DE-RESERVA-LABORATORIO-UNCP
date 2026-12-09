import { useQuery } from "@tanstack/react-query";
import { api, errorMessage } from "../../services/api";
import type { Permission } from "../auth/types";
import { Card, ErrorState, LoadingState } from "../../components/ui";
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
export function PermissionsPage() {
  const result = useQuery({
    queryKey: ["permissions"],
    queryFn: async () => (await api.get<Permission[]>("/permissions")).data,
  });
  const modules = [...new Set(result.data?.map((p) => p.module) ?? [])];
  return (
    <>
      <PageHeader
        title="Permisos"
        description="Catálogo de permisos disponibles en el sistema."
      />
      <div className="page-content">
        {result.isLoading ? (
          <LoadingState />
        ) : result.isError ? (
          <ErrorState message={errorMessage(result.error)} />
        ) : (
          modules.map((module) => (
            <Card key={module}>
              <h2>{names[module] ?? module}</h2>
              <ul className="permission-catalog">
                {result.data
                  ?.filter((p) => p.module === module)
                  .map((p) => (
                    <li key={p.id}>
                      {actions[p.code.split(".")[1]] ?? p.name}{" "}
                      <span className="caption">({p.code})</span>
                    </li>
                  ))}
              </ul>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
