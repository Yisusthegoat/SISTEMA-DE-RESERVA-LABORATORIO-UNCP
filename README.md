# Sistema de Reserva de Laboratorios, Equipos y Préstamo de Componentes Electrónicos FIS – UNCP

Proyecto académico de Desarrollo de Aplicación Web de la Universidad Nacional del Centro del Perú. Integrantes: Huayta Hinojosa Henry Hans y Ñahuinripa Zamudio Jesús Antonio.

La plataforma busca facilitar la gestión de laboratorios, equipos y componentes, sus reservas, préstamos y devoluciones. Se prevén usuarios, roles y permisos, disponibilidad, dashboard y reportes. Esta fase establece la infraestructura y la interfaz inicial; los módulos y la autenticación aún no están implementados. Los datos de la pantalla principal son ejemplos.

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> F[React + Vite]
  F -->|HTTP /api| B[Express + TypeScript]
  B -->|Prisma| D[(PostgreSQL 17)]
```

El frontend organiza sus futuras funcionalidades por módulo y comparte el cliente HTTP y los componentes visuales. El backend separa configuración y módulos; el servicio de salud consulta PostgreSQL. No hay acceso directo desde el navegador a la base de datos. El esquema Prisma está vacío deliberadamente, sin tablas de negocio. Los permisos y su comprobación en servidor se implementarán junto con la autenticación.

```text
frontend/src/features/ Funcionalidades y páginas
frontend/src/components/ Componentes y layouts compartidos
frontend/src/routes/  Configuración de navegación
frontend/src/tokens.css Tokens visuales compartidos
backend/src/config/   Variables de entorno y Prisma
backend/src/modules/  Módulos de la API: rutas, controladores y servicios
backend/prisma/       Esquema Prisma
docker-compose.yml    PostgreSQL local
AGENTS.md             Convenciones de desarrollo
```

## Requisitos y puesta en marcha

Se requieren Node.js 24, npm, Docker Desktop y Docker Compose. Desde PowerShell en la raíz del repositorio:

1. Copie `.env.example` a `.env`, cambie la contraseña y, si 5432 está ocupado, ajuste `POSTGRES_PORT`. Copie `backend/.env.example` a `backend/.env` y use allí la misma contraseña y puerto en `DATABASE_URL`. Copie `frontend/.env.example` a `frontend/.env`. Los archivos reales `.env` no se versionan. Si cambia la contraseña tras crear el volumen de PostgreSQL, esta no se actualiza automáticamente: deberá gestionarla en PostgreSQL.
2. Ejecute `npm ci` para instalar la herramienta de la raíz y `npm run setup` para instalar ambas aplicaciones y generar el cliente Prisma. Detenga primero los servidores de desarrollo para evitar bloqueos de archivos en Windows.
3. Ejecute `npm run db:up`. PostgreSQL se expone solo en localhost y los datos se conservan en un volumen independiente.
4. Ejecute `npm run dev` para iniciar ambas aplicaciones. Para ejecutar solo una, use `npm run dev:frontend` o `npm run dev:backend`. Vite requiere el puerto 5173 y mostrará un error si ya está ocupado; detenga la instancia anterior del proyecto antes de iniciar otra.

`npm run db:logs` muestra los registros de PostgreSQL; `npm run db:down` detiene y elimina los contenedores y la red de este Compose sin eliminar el volumen. No use `-v` si desea conservar los datos.

Frontend: http://localhost:5173. API: http://localhost:3000/api/health. Swagger: http://localhost:3000/api/docs. `GET /api/health` devuelve 200 si PostgreSQL responde a una consulta real, o 503 si no está disponible.

Variables: `POSTGRES_PASSWORD` y `POSTGRES_PORT` configuran Docker; `DATABASE_URL`, `PORT` y `CLIENT_ORIGIN` configuran el backend; `VITE_API_URL` configura el frontend. Ajuste el origen CORS si cambia el puerto de Vite.

## Calidad y compilación

Desde la raíz, `npm run typecheck`, `npm run lint` y `npm run build` comprueban ambas aplicaciones. El typecheck y la compilación del backend generan el cliente Prisma y requieren `backend/.env`. `npm start --prefix backend` inicia el backend compilado. No existe aún una suite automatizada de pruebas de negocio; el endpoint de salud permite comprobar la integración real con PostgreSQL.

## Auditoría de dependencias

La auditoría del 8 de diciembre de 2026 informó tres entradas altas en backend para una sola cadena: `prisma` (dependencia de desarrollo directa) → `@prisma/config` → `effect` 3.20.0 (transitivas). [GHSA-7589-6fvf-x4pw](https://github.com/Effect-TS/effect/security/advisories/GHSA-7589-6fvf-x4pw) afecta a `effect` hasta 3.22.0 y se corrige en 3.22.1: la evaluación de ciertas plantillas con entrada no confiable puede bloquear el proceso. Prisma 7.10.1 fija exactamente la versión afectada; [el proveedor registra la actualización pendiente](https://github.com/prisma/orm/issues/31125). npm propone Prisma 6.12.0, cambio incompatible con la configuración actual, por lo que no se aplicó. No se fuerza un override fuera del rango declarado por Prisma. El riesgo identificado está asociado a la CLI y su configuración durante desarrollo y compilación; no se ha demostrado exposición de datos HTTP a ese código. `npm audit --omit=dev` también informa la cadena por la resolución de dependencias, por lo que omitir dependencias de desarrollo no basta para afirmar que desaparece del árbol. Para despliegue, genere el cliente en compilación, no ejecute la CLI con configuraciones o entradas no confiables y revise las dependencias efectivamente incluidas en el artefacto. Revise periódicamente `npm audit` y actualice Prisma cuando publique una corrección compatible.

## Revisión manual de la interfaz

- En escritorio y móvil, comprobar menú, ruta activa, tabla y que los ejemplos se identifiquen como demostración.
- Con teclado, abrir el diálogo de detalles, recorrer sus controles con Tab y Shift+Tab, comprobar que no se accede al fondo y cerrarlo con Escape; verificar que el foco regrese al botón que lo abrió.
- Comprobar los indicadores de disponibilidad con API y PostgreSQL activos y con el servicio detenido, y revisar Swagger en el navegador.

## Tecnologías y decisiones

React, Vite, TypeScript estricto, Tailwind CSS, React Router, Lucide, Axios y TanStack Query forman el frontend. Express, TypeScript, Prisma, Zod, Helmet, CORS y Swagger forman el backend. Las versiones exactas se fijan en los archivos `package-lock.json`. No se ha añadido autenticación simulada ni datos persistidos de ejemplo. Se añadirá React Hook Form cuando exista un formulario de negocio; no se usa shadcn/ui en esta fase para evitar dependencias innecesarias.

La configuración inicial se desarrolla en `main`; las ramas existentes `frontend` y `backend` se sincronizarán manualmente según el flujo del equipo. No se han creado ramas ni commits automáticamente.
