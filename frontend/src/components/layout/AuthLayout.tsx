import { FlaskConical } from "lucide-react";
import type { ReactNode } from "react";

/** Estructura para las futuras pantallas de autenticación; no realiza autenticación. */
export function AuthLayout({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <main className="auth-layout">
      <div className="auth-content">
        <div className="auth-brand">
          <div className="brand-icon">
            <FlaskConical size={20} aria-hidden="true" />
          </div>
          <strong>FIS LAB · UNCP</strong>
        </div>
        <section className="card">
          <header className="page-header">
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </header>
          <div className="auth-body">{children}</div>
        </section>
      </div>
    </main>
  );
}
