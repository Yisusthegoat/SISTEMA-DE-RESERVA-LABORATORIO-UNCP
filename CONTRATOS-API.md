# Contratos HTTP pendientes de implementación

Todas las rutas están bajo `/api`, requieren Bearer y devuelven errores `{ message: string }`. Los listados usan `page` (desde 1), `limit` y responden `{ items, total, page, limit }`. Los filtros vacíos se ignoran. Los permisos y la propiedad se verifican en el servidor. Fechas completas: ISO 8601; horarios: `HH:mm` en America/Lima.

## Laboratorios y reservas

- `GET /laboratories?search=&status=&page=&limit=` y `POST /laboratories`; `PATCH /laboratories/:id`. Campos: `code`, `name`, `description`, `location`, `capacity`, `responsible`, `status` (`ACTIVE`, `MAINTENANCE`, `INACTIVE`), `observations`; listado incluye `id` y `schedules`.
- `PUT /laboratories/:id/schedules` recibe `{ schedules: [{ weekday, startTime, endTime }] }` (domingo = 0); `GET /laboratories/:id/availability?date=YYYY-MM-DD` devuelve `{ date, intervals: [{ startTime, endTime }] }` sin intervalos reservados.
- `GET /reservations?status=&page=&limit=` limita resultados propios salvo permiso `reservations.read_all`. `POST /reservations` recibe `laboratoryId`, `startsAt`, `endsAt`, `purpose`, `participants`, `observations`. El listado incluye `id`, `code`, `laboratory: { name }`, `requester: { firstName, lastName }`, fechas, campos de solicitud, `status` (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`, `FINISHED`) y `rejectionReason`.
- `POST /reservations/:id/approve`, `/reject` (`{ reason }`), `/cancel`, `/finish` aplican transiciones explícitas y verificación de permisos y propiedad.

## Recursos e inventario

- `GET /equipment?search=&status=&page=&limit=`, `POST /equipment`, `PATCH /equipment/:id`: `code`, `assetCode`, `name`, `category`, `brand`, `model`, `serialNumber`, `laboratoryId`, `status` (`AVAILABLE`, `COMMITTED`, `LOANED`, `MAINTENANCE`, `OUT_OF_SERVICE`), `condition`, `observations`. El cliente no puede fijar estados de compromiso o préstamo; son derivados de operaciones.
- `GET /components?search=&page=&limit=`, `POST /components`, `PATCH /components/:id`: `code`, `name`, `category`, `description`, `unit`, `minimumStock`, `location`, `isActive`. Respuesta incluye `id`, `totalStock`, `availableStock`, `committedStock`; las existencias no son editables directamente.
- `GET /inventory/movements?type=&page=&limit=` devuelve `id`, `component: { code, name }`, `type` (`IN`, `OUT`, `ADJUSTMENT`), `quantity`, `reason`, `createdAt`, `actor: { firstName, lastName }`. `POST /inventory/movements` recibe `componentId`, `type`, `quantity`, `reason`; ajuste es variación firmada y las demás cantidades son positivas.

## Préstamos y devoluciones

- `GET /loans?status=&pendingReturn=&page=&limit=` respeta propiedad salvo `loans.read_all`; los resultados incluyen `id`, `code`, `requester`, `purpose`, `dueAt`, `observations`, `status` (`PENDING`, `APPROVED`, `REJECTED`, `DELIVERED`, `PARTIALLY_RETURNED`, `RETURNED`, `CANCELLED`), `rejectionReason`, `overdue` y `details` con `id`, `equipmentId`, `componentId`, `name`, `requested`, `approved`, `delivered`, `returned`.
- `POST /loans` recibe `purpose`, `dueAt`, `observations`, `details: [{ equipmentId | componentId, quantity }]`, exactamente un recurso por detalle.
- `POST /loans/:id/approve` y `/deliver` reciben `{ details: [{ loanDetailId, quantity }] }`; `/reject` recibe `{ reason }`; `/cancel` no necesita cuerpo. La aprobación compromete recursos en una transacción.
- `POST /loans/:id/returns` recibe `{ details: [{ loanDetailId, good, damaged, missing, observations }] }`; los tres conteos son enteros no negativos y su suma no excede el saldo pendiente.

## Indicadores, reportes y auditoría

- `GET /dashboard` devuelve `{ indicators: [{ key, label, value }] }`, filtrado por permisos y propiedad.
- `GET /reports/:type?from=&to=&status=&page=&limit=` devuelve `{ columns: [{ key, label }], items: [{ id, values: { [key]: string | number | null } }], total, page, limit }`; tipos `reservations`, `loans`, `returns`, `inventory`, `overdue`, `low-stock`, `utilization`. `GET /reports/:type/csv` acepta los mismos filtros sin paginación, exige `reports.read` y protege contra fórmulas de hoja de cálculo.
- `GET /audit?search=&page=&limit=` exige `audit.read`; cada evento contiene `id`, `action`, `entity`, `entityId`, `createdAt`, `actor: { firstName, lastName } | null`, `description`, sin secretos.

Estos contratos son propuestas de integración; no implican que los endpoints existan ni que el código haya sido verificado.
