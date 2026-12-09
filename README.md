# Sistema de Reserva de Laboratorios, Equipos y Préstamo de Componentes Electrónicos FIS – UNCP

Proyecto académico de Desarrollo de Aplicación Web de la Universidad Nacional del Centro del Perú. Integrantes: Huayta Hinojosa Henry Hans y Ñahuinripa Zamudio Jesús Antonio.

**Estado de avance:** la rama de frontend contiene trabajo local en curso para autenticación y administración de usuarios, roles y permisos. Se amplió el modal compartido y se agregó búsqueda y confirmación a la asignación de permisos. Los módulos de laboratorios, inventario, reservas, préstamos, devoluciones y reportes aún no están implementados; no se ha completado la integración final ni la verificación con PostgreSQL. Antes de continuar, conserve los cambios locales y revise el stash existente sin aplicarlo automáticamente.

**Continuación pendiente:** se agregaron interfaces preliminares de laboratorios y reservas y un dashboard que solicita indicadores a la API. Sus endpoints todavía no existen en backend; los contratos planteados son `/laboratories`, `/laboratories/:id/schedules`, `/laboratories/:id/availability`, `/reservations`, `/reservations/:id/{approve,reject,cancel,finish}` y `/dashboard`. No se han ejecutado verificaciones de estos cambios. Faltan los demás módulos, los servicios correspondientes, migraciones e integración entre ramas.

**Avance posterior:** se añadieron interfaces iniciales para equipos, componentes, movimientos de inventario, préstamos, devoluciones, reportes y auditoría. Sus contratos propuestos están en [CONTRATOS-API.md](CONTRATOS-API.md). Ninguno de estos endpoints de negocio existe todavía en el backend; también faltan las entidades, migraciones, reglas transaccionales, seed y Swagger. Las interfaces requieren completar y revisar sus flujos, filtros, validaciones, notificaciones y permisos antes de considerarlas terminadas. No se ejecutaron pruebas ni compilación para este avance.

La plataforma busca facilitar la gestión de laboratorios, equipos y componentes, sus reservas, préstamos y devoluciones. El backend incluye autenticación y gestión inicial de usuarios, roles y permisos; los módulos de recursos y operaciones quedan pendientes. Los datos de la pantalla principal son ejemplos.

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> F[React + Vite]
  F -->|HTTP /api| B[Express + TypeScript]
  B -->|Prisma| D[(PostgreSQL 17)]
```

El frontend organiza sus futuras funcionalidades por módulo y comparte el cliente HTTP y los componentes visuales. El backend separa configuración y módulos; el servicio de salud consulta PostgreSQL. No hay acceso directo desde el navegador a la base de datos. Prisma modela usuarios, roles, permisos, sus relaciones y sesiones; los módulos de negocio aún no tienen tablas.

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
4. Configure en `backend/.env` un `JWT_SECRET` aleatorio de al menos 32 caracteres y las tres contraseñas de seed distintas de al menos 12 caracteres; no use los valores de ejemplo. Ejecute `npm run db:migrate --prefix backend` y `npm run seed --prefix backend`.
5. Ejecute `npm run dev` para iniciar ambas aplicaciones. Para ejecutar solo una, use `npm run dev:frontend` o `npm run dev:backend`. Vite requiere el puerto 5173 y mostrará un error si ya está ocupado; detenga la instancia anterior del proyecto antes de iniciar otra.

`npm run db:logs` muestra los registros de PostgreSQL; `npm run db:down` detiene y elimina los contenedores y la red de este Compose sin eliminar el volumen. No use `-v` si desea conservar los datos.

Frontend: http://localhost:5173. API: http://localhost:3000/api/health. Swagger: http://localhost:3000/api/docs. `GET /api/health` devuelve 200 si PostgreSQL responde a una consulta real, o 503 si no está disponible.

Variables: `POSTGRES_PASSWORD` y `POSTGRES_PORT` configuran Docker; `DATABASE_URL`, `PORT` y `CLIENT_ORIGIN` configuran el backend; `VITE_API_URL` configura el frontend. Ajuste el origen CORS si cambia el puerto de Vite.

## Calidad y compilación

Desde la raíz, `npm run typecheck`, `npm run lint` y `npm run build` comprueban ambas aplicaciones. El typecheck y la compilación del backend generan el cliente Prisma y requieren `backend/.env`. `npm start --prefix backend` inicia el backend compilado.

## Autenticación y autorización

La migración versionada crea `User`, `Role`, `Permission`, `UserRole`, `RolePermission` y `RefreshSession`. Las contraseñas se almacenan con Argon2id y los refresh tokens aleatorios solo como hash SHA-256. El access token JWT de corta duración identifica usuario y sesión; en cada solicitud se consultan estado, sesión, roles activos y permisos vigentes. La rotación invalida la sesión anterior. La desactivación y el cambio de contraseña revocan las sesiones. Un bloqueo transaccional serializa la revocación, las asignaciones de roles y la protección del último administrador activo.

El seed registra `admin@example.test`, `encargado@example.test` y `estudiante@example.test` con las contraseñas correspondientes `SEED_ADMIN_PASSWORD`, `SEED_MANAGER_PASSWORD` y `SEED_STUDENT_PASSWORD` de `backend/.env`. Son datos sintéticos. El seed es repetible y no cambia contraseñas ni asigna privilegios a usuarios existentes; restablece asociaciones iniciales de permisos ausentes. En una instalación existente verifique los correos antes de ejecutarlo.

- ADMIN: todos los permisos registrados. Solo ADMIN puede administrar roles, asignaciones y permisos; el rol ADMIN no puede desactivarse ni perder permisos.
- LAB_MANAGER: dashboard, lectura y gestión de laboratorios, equipos y componentes; lectura y decisión de reservas y préstamos, entrega, devoluciones y reportes.
- STUDENT: dashboard y consulta de recursos; lectura, creación y cancelación de sus propias solicitudes de reserva y préstamo. Los módulos futuros deberán comprobar la propiedad en cada consulta y operación.

El frontend futuro enviará `POST /api/auth/login` con correo y contraseña, `Origin` autorizado y credenciales de cookies; recibirá un access token en JSON y una cookie HttpOnly `refreshToken` (`SameSite=Strict`, `Secure` en producción). Enviará el token como `Authorization: Bearer ...`. `POST /api/auth/refresh` rota la cookie y entrega un nuevo token; `logout` revoca la sesión y `change-password` revoca todas. Las rutas que utilizan cookies exigen un `Origin` exactamente igual a `CLIENT_ORIGIN`; configúrese HTTPS en producción. CORS permite ese origen y credenciales. Swagger en `/api/docs` enumera las rutas y permisos.

La limitación de autenticación utiliza memoria local: en un despliegue con varias instancias se necesita un almacén compartido y configuración explícita de proxy confiable. No se implementan aún políticas de propiedad para módulos futuros.

### Contrato HTTP para el frontend

Todas las rutas siguientes están bajo `/api`; los cuerpos y respuestas son JSON salvo la cookie. Use `withCredentials: true` en Axios para login, refresh y logout y mantenga el access token en memoria. No intente leer la cookie HttpOnly desde JavaScript. Las mutaciones con cookie requieren `Origin: CLIENT_ORIGIN`; el navegador lo envía automáticamente.

- `POST /auth/login`: recibe `{ email, password }`; devuelve `{ accessToken, expiresIn }`, donde `expiresIn` son segundos, y establece la cookie. El correo se normaliza a minúsculas.
- `POST /auth/refresh`: envía la cookie y devuelve el mismo formato de token y una cookie nueva. La anterior deja de ser válida; un token de acceso de la sesión anterior también se invalida.
- `POST /auth/logout`: envía la cookie y devuelve `{ message }`; revoca la sesión y limpia la cookie.
- `GET /auth/me`: requiere Bearer y devuelve el usuario con `roles: [{ role: { id, code, name, isActive } }]` y `permissions: string[]` con permisos efectivos. `POST /auth/change-password` recibe `{ currentPassword, newPassword }`, requiere Bearer y origen autorizado; devuelve `{ message }` e invalida todas las sesiones.
- `GET /users?search=&isActive=true&page=1&limit=20` requiere `users.read` y devuelve `{ items, total, page, limit }`. `isActive` es opcional y solo acepta `true` o `false`; página empieza en 1 y límite está entre 1 y 100. `GET /users/:id` devuelve un usuario; `POST /users` acepta `{ firstName, lastName, email, studentCode?, password }` y asigna STUDENT. `PATCH /users/:id` admite los datos de identidad, `PATCH /users/:id/status` recibe `{ isActive }`, y `PUT /users/:id/roles` recibe `{ roleIds: string[] }`.
- `GET /roles` y `GET /roles/:id` devuelven roles con `permissions: [{ roleId, permissionId, permission }]`. `POST /roles` recibe `{ name, code, description }`; `PATCH /roles/:id` admite `name`, `description` e `isActive`; `PUT /roles/:id/permissions` recibe `{ permissionIds: string[] }`. `GET /permissions` devuelve objetos con `id, name, code, description, module`. Las escrituras de roles y asignaciones exigen también el rol ADMIN.

Las respuestas de error tienen `{ message: string }`; en errores Zod 400 pueden incluir `issues: [{ path, message }]`. Se usan 401 para credenciales o sesión inválidas, 403 para origen o autorización denegados, 404 para recursos inexistentes, 409 para duplicados o restricciones, 429 para rate limiting y 500 para errores internos. El contrato detallado de cada operación y sus códigos está en Swagger.

## Pruebas de integración

Las pruebas modifican exclusivamente una base llamada `fis_lab_test_phase04a`; nunca apunte la suite a la base normal. Cree esa base vacía en el PostgreSQL del proyecto, configure temporalmente `DATABASE_URL` con ella, ejecute `npm run db:migrate --prefix backend`, dos veces `npm run seed --prefix backend` y después `npm test --prefix backend`. Mantenga en el entorno las variables locales del seed. El guard de la suite rechaza otros nombres de base. Las pruebas modifican cuentas sintéticas y restauran su estado al terminar; no eliminan el volumen.

## Auditoría de dependencias

La auditoría del 8 de diciembre de 2026 informó tres entradas altas en backend para una sola cadena: `prisma` (dependencia de desarrollo directa) → `@prisma/config` → `effect` 3.20.0 (transitivas). [GHSA-7589-6fvf-x4pw](https://github.com/Effect-TS/effect/security/advisories/GHSA-7589-6fvf-x4pw) afecta a `effect` hasta 3.22.0 y se corrige en 3.22.1: la evaluación de ciertas plantillas con entrada no confiable puede bloquear el proceso. Prisma 7.10.1 fija exactamente la versión afectada; [el proveedor registra la actualización pendiente](https://github.com/prisma/orm/issues/31125). npm propone Prisma 6.12.0, cambio incompatible con la configuración actual, por lo que no se aplicó. No se fuerza un override fuera del rango declarado por Prisma. El riesgo identificado está asociado a la CLI y su configuración durante desarrollo y compilación; no se ha demostrado exposición de datos HTTP a ese código. `npm audit --omit=dev` también informa la cadena por la resolución de dependencias, por lo que omitir dependencias de desarrollo no basta para afirmar que desaparece del árbol. Para despliegue, genere el cliente en compilación, no ejecute la CLI con configuraciones o entradas no confiables y revise las dependencias efectivamente incluidas en el artefacto. Revise periódicamente `npm audit` y actualice Prisma cuando publique una corrección compatible.

## Revisión manual de la interfaz

- En escritorio y móvil, comprobar menú, ruta activa, tabla y que los ejemplos se identifiquen como demostración.
- Con teclado, abrir el diálogo de detalles, recorrer sus controles con Tab y Shift+Tab, comprobar que no se accede al fondo y cerrarlo con Escape; verificar que el foco regrese al botón que lo abrió.
- Comprobar los indicadores de disponibilidad con API y PostgreSQL activos y con el servicio detenido, y revisar Swagger en el navegador.

## Tecnologías y decisiones

React, Vite, TypeScript estricto, Tailwind CSS, React Router, Lucide, Axios y TanStack Query forman el frontend. Express, TypeScript, Prisma, Zod, Helmet, CORS y Swagger forman el backend. Las versiones exactas se fijan en los archivos `package-lock.json`. El frontend todavía no implementa la interfaz de autenticación.

La fase de backend se desarrolla en la rama `backend`. No se han creado ramas ni commits automáticamente.
