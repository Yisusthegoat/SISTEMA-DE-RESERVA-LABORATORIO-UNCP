import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { Button, Input, ErrorState } from "../../components/ui";
import { errorMessage } from "../../services/api";
import { useAuth } from "./AuthContext";
const schema = z.object({
  email: z.string().trim().email("Ingrese un correo válido."),
  password: z.string().min(1, "Ingrese su contraseña."),
});
type Values = z.infer<typeof schema>;
export function Login() {
  const { login, expired } = useAuth();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  return (
    <AuthLayout
      title="Iniciar sesión"
      description="Facultad de Ingeniería de Sistemas · UNCP"
    >
      <p className="muted card-description">
        Acceda al sistema de reservas y gestión de recursos.
      </p>
      {expired && (
        <ErrorState message="Su sesión ha expirado. Inicie sesión nuevamente." />
      )}
      {message && <ErrorState message={message} />}
      <form
        className="form-stack"
        onSubmit={handleSubmit(async (values) => {
          setMessage("");
          try {
            await login(values.email, values.password);
          } catch (error) {
            setMessage(errorMessage(error));
          }
        })}
      >
        <label htmlFor="login-email">Correo electrónico</label>
        <Input
          id="login-email"
          type="email"
          autoComplete="username"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <span id="login-email-error" className="error-text" role="alert">
            {errors.email.message}
          </span>
        )}
        <label htmlFor="login-password">Contraseña</label>
        <div className="password-field">
          <Input
            id="login-password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <Button
            variant="ghost"
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </Button>
        </div>
        {errors.password && (
          <span className="error-text" role="alert">
            {errors.password.message}
          </span>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
        </Button>
      </form>
    </AuthLayout>
  );
}
