import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./AuthContext";
import { api, errorMessage } from "../../services/api";
import { Button, Card, ErrorState, Input } from "../../components/ui";
import { PageHeader } from "../../components/layout/PageHeader";
const schema = z
  .object({
    currentPassword: z.string().min(1, "Ingrese la contraseña actual."),
    newPassword: z.string().min(12, "Use al menos 12 caracteres.").max(128),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, {
    path: ["confirm"],
    message: "Las contraseñas no coinciden.",
  });
type Values = z.infer<typeof schema>;
export function ProfilePage() {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
  });
  if (!user) return null;
  return (
    <>
      <PageHeader
        title="Mi perfil"
        description="Datos de su cuenta y seguridad."
      />
      <div className="content-grid page-content">
        <Card>
          <h2>Información personal</h2>
          <p>
            {user.firstName} {user.lastName}
          </p>
          <p>{user.email}</p>
          <p className="muted">
            {user.roles.map((item) => item.role.name).join(", ")}
          </p>
        </Card>
        <Card>
          <h2>Cambiar contraseña</h2>
          <p className="caption">
            Al cambiarla se cerrarán todas sus sesiones.
          </p>
          {message && <ErrorState message={message} />}
          <form
            className="form-stack"
            onSubmit={handleSubmit(async (value) => {
              setMessage("");
              try {
                await api.post("/auth/change-password", {
                  currentPassword: value.currentPassword,
                  newPassword: value.newPassword,
                });
                queryClient.clear();
                await logout().catch(() => undefined);
              } catch (error) {
                setMessage(errorMessage(error));
              }
            })}
          >
            {(["currentPassword", "newPassword", "confirm"] as const).map(
              (field, index) => (
                <div className="form-field" key={field}>
                  <label htmlFor={field}>
                    {
                      [
                        "Contraseña actual",
                        "Nueva contraseña",
                        "Confirmar contraseña",
                      ][index]
                    }
                  </label>
                  <Input
                    id={field}
                    type="password"
                    autoComplete={index ? "new-password" : "current-password"}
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : "Cambiar contraseña"}
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
