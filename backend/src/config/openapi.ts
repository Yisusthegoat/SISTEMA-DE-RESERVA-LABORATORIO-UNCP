const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const str = { type: 'string' }, uuid = { type: 'string', format: 'uuid' }, date = { type: 'string', format: 'date-time' };
const array = (items: unknown) => ({ type: 'array', items });
const object = (properties: Record<string, unknown>, required: string[] = []) => ({ type: 'object', properties, required, additionalProperties: false });
const body = (schema: unknown) => ({ required: true, content: { 'application/json': { schema } } });
const json = (schema: unknown, description: string) => ({ description, content: { 'application/json': { schema } } });
const errors: Record<string, unknown> = Object.fromEntries(Object.entries({ '400': 'Datos inválidos', '401': 'No autenticado o sesión inválida', '403': 'Origen, rol o permiso no autorizado', '404': 'Recurso no encontrado', '409': 'Conflicto o restricción', '429': 'Límite de solicitudes', '500': 'Error interno' }).map(([code, description]) => [code, json(ref('Error'), description)]));
const id = { name: 'id', in: 'path', required: true, schema: uuid };
const origin = { name: 'Origin', in: 'header', required: true, description: 'Debe coincidir con CLIENT_ORIGIN.', schema: { type: 'string', format: 'uri' } };
const cookie = { name: 'refreshToken', in: 'cookie', required: true, description: 'Cookie HttpOnly emitida por login o refresh.', schema: str };
type OpOptions = { summary: string; permission?: string; cookieAuth?: boolean; result: unknown; status?: '200' | '201'; request?: unknown; params?: unknown[]; errors?: string[]; cookieResponse?: boolean };
function op(options: OpOptions) {
  const status = options.status ?? '200';
  const response = json(options.result, status === '201' ? 'Creado' : 'Operación satisfactoria');
  return { summary: options.summary, ...(options.permission ? { description: `Autorización: ${options.permission}`, security: [{ bearerAuth: [] }] } : options.cookieAuth ? { security: [{ refreshCookie: [] }] } : {}),
    ...(options.request ? { requestBody: body(options.request) } : {}), ...(options.params ? { parameters: options.params } : {}),
    responses: { [status]: options.cookieResponse ? { ...response, headers: { 'Set-Cookie': { description: 'Cookie refreshToken HttpOnly; Secure en producción', schema: str } } } : response,
      ...Object.fromEntries((options.errors ?? ['400','401','403','500']).map(code => [code, errors[code]])) } };
}
const name = { type: 'string', minLength: 1, maxLength: 100 };
const email = { type: 'string', format: 'email', maxLength: 254 };
const password = { type: 'string', format: 'password', minLength: 12, maxLength: 128 };
const userFields = { firstName: name, lastName: name, email, studentCode: { type: 'string', minLength: 1, maxLength: 50 } };
const roleFields = { name, code: { type: 'string', pattern: '^[A-Z][A-Z0-9_]{1,49}$' }, description: { type: 'string', maxLength: 500 } };
const commonErrors = ['400','401','403','404','409','500'];
export const openapi = {
  openapi: '3.0.3', info: { title: 'FIS Lab API', version: '0.2.0' },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, refreshCookie: { type: 'apiKey', in: 'cookie', name: 'refreshToken' } }, schemas: {
    Error: { type: 'object', required: ['message'], properties: { message: str, issues: array(object({ path: array({ oneOf: [str, { type: 'integer' }] }), message: str }, ['path','message'])) } },
    Message: object({ message: str }, ['message']),
    AccessToken: object({ accessToken: str, expiresIn: { type: 'integer', description: 'Segundos de vigencia' } }, ['accessToken','expiresIn']),
    Permission: object({ id: uuid, name: str, code: str, description: str, module: str }, ['id','name','code','description','module']),
    Role: { ...object({ id: uuid, name: str, code: str, description: str, isActive: { type: 'boolean' }, createdAt: date, updatedAt: date }, ['id','name','code','description','isActive','createdAt','updatedAt']), additionalProperties: true },
    RoleSummary: object({ id: uuid, code: str, name: str, isActive: { type: 'boolean' } }, ['id','code','name','isActive']),
    RoleWithPermissions: { allOf: [ref('Role'), { type: 'object', properties: { permissions: array(object({ roleId: uuid, permissionId: uuid, permission: ref('Permission') }, ['roleId','permissionId','permission'])) }, required: ['permissions'] }] },
    User: { ...object({ id: uuid, firstName: str, lastName: str, email: str, studentCode: { type: 'string', nullable: true }, isActive: { type: 'boolean' }, createdAt: date, updatedAt: date, roles: array(object({ role: ref('RoleSummary') }, ['role'])) }, ['id','firstName','lastName','email','studentCode','isActive','createdAt','updatedAt','roles']), additionalProperties: true },
    Profile: { allOf: [ref('User'), { type: 'object', properties: { permissions: array(str) }, required: ['permissions'] }] },
    UserPage: object({ items: array(ref('User')), total: { type: 'integer', minimum: 0 }, page: { type: 'integer', minimum: 1 }, limit: { type: 'integer', minimum: 1, maximum: 100 } }, ['items','total','page','limit']),
    Health: object({ status: { type: 'string', enum: ['ok','degraded'] }, database: { type: 'string', enum: ['available','unavailable'] } }, ['status','database']),
  } },
  paths: {
    '/api/health': { get: { summary: 'Estado de API y PostgreSQL', responses: { '200': json(ref('Health'), 'Disponible'), '503': json(ref('Health'), 'Base no disponible') } } },
    '/api/auth/login': { post: op({ summary: 'Iniciar sesión', result: ref('AccessToken'), request: object({ email, password: { ...password, minLength: 0 } }, ['email','password']), params: [origin], errors: ['400','401','403','429','500'], cookieResponse: true }) },
    '/api/auth/refresh': { post: op({ summary: 'Rotar sesión', cookieAuth: true, result: ref('AccessToken'), params: [origin,cookie], errors: ['401','403','429','500'], cookieResponse: true }) },
    '/api/auth/logout': { post: op({ summary: 'Cerrar sesión', cookieAuth: true, result: ref('Message'), params: [origin,cookie], errors: ['401','403','429','500'], cookieResponse: true }) },
    '/api/auth/me': { get: op({ summary: 'Consultar perfil y permisos efectivos', permission: 'usuario autenticado', result: ref('Profile'), errors: ['401','429','500'] }) },
    '/api/auth/change-password': { post: op({ summary: 'Cambiar contraseña y revocar sesiones', permission: 'usuario autenticado', result: ref('Message'), request: object({ currentPassword: { ...password, minLength: 0 }, newPassword: password }, ['currentPassword','newPassword']), params: [origin], errors: ['400','401','403','409','429','500'], cookieResponse: true }) },
    '/api/users': {
      get: op({ summary: 'Buscar usuarios', permission: 'users.read', result: ref('UserPage'), params: [{ name: 'search', in: 'query', schema: { ...str, maxLength: 100, default: '' } }, { name: 'isActive', in: 'query', schema: { type: 'string', enum: ['true','false'] } }, { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } }, { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } }], errors: ['400','401','403','500'] }),
      post: op({ summary: 'Crear usuario con rol STUDENT', permission: 'users.create', result: ref('User'), status: '201', request: object({ ...userFields, password }, ['firstName','lastName','email','password']), errors: ['400','401','403','409','500'] }) },
    '/api/users/{id}': { get: op({ summary: 'Consultar usuario', permission: 'users.read', result: ref('User'), params: [id], errors: commonErrors }), patch: op({ summary: 'Actualizar usuario', permission: 'users.update', result: ref('User'), request: { ...object({ ...userFields, studentCode: { ...userFields.studentCode, nullable: true } }), minProperties: 1 }, params: [id], errors: commonErrors }) },
    '/api/users/{id}/status': { patch: op({ summary: 'Cambiar estado', permission: 'users.activate o users.deactivate', result: ref('User'), request: object({ isActive: { type: 'boolean' } }, ['isActive']), params: [id], errors: commonErrors }) },
    '/api/users/{id}/roles': { put: op({ summary: 'Asignar roles', permission: 'ADMIN y roles.manage', result: ref('User'), request: object({ roleIds: { ...array(uuid), minItems: 1, maxItems: 30, uniqueItems: true } }, ['roleIds']), params: [id], errors: commonErrors }) },
    '/api/roles': { get: op({ summary: 'Listar roles', permission: 'roles.read', result: array(ref('RoleWithPermissions')), errors: ['401','403','500'] }), post: op({ summary: 'Crear rol', permission: 'ADMIN y roles.manage', result: ref('Role'), status: '201', request: object(roleFields, ['name','code','description']), errors: ['400','401','403','409','500'] }) },
    '/api/roles/{id}': { get: op({ summary: 'Consultar rol', permission: 'roles.read', result: ref('RoleWithPermissions'), params: [id], errors: commonErrors }), patch: op({ summary: 'Actualizar rol', permission: 'ADMIN y roles.manage', result: ref('Role'), request: { ...object({ name, description: roleFields.description, isActive: { type: 'boolean' } }), minProperties: 1 }, params: [id], errors: commonErrors }) },
    '/api/roles/{id}/permissions': { put: op({ summary: 'Asignar permisos; ADMIN protegido', permission: 'ADMIN y permissions.manage', result: ref('RoleWithPermissions'), request: object({ permissionIds: { ...array(uuid), maxItems: 100, uniqueItems: true } }, ['permissionIds']), params: [id], errors: commonErrors }) },
    '/api/permissions': { get: op({ summary: 'Listar permisos', permission: 'permissions.read', result: array(ref('Permission')), errors: ['401','403','500'] }) },
  },
};

// Contratos operativos; los permisos se aplican también en los middlewares y servicios.
Object.assign(openapi.paths, {
  '/api/laboratories': { get: op({summary:'Listar laboratorios',permission:'laboratories.read',result:object({items:array(object({})),total:{type:'integer'},page:{type:'integer'},limit:{type:'integer'}})}), post: op({summary:'Registrar laboratorio',permission:'laboratories.manage',status:'201',request:object({},[]),result:object({})}) },
  '/api/laboratories/{id}': { patch: op({summary:'Actualizar laboratorio',permission:'laboratories.manage',params:[id],request:object({}),result:object({})}) },
  '/api/laboratories/{id}/schedules': { put: op({summary:'Actualizar horarios',permission:'laboratories.manage',params:[id],request:object({schedules:array(object({weekday:{type:'integer'},startTime:str,endTime:str}))},['schedules']),result:object({})}) },
  '/api/laboratories/{id}/availability': { get: op({summary:'Consultar disponibilidad en hora de Lima',permission:'laboratories.read',params:[id,{name:'date',in:'query',required:true,schema:{type:'string',format:'date'}}],result:object({date:str,intervals:array(object({startTime:str,endTime:str}))})}) },
  '/api/reservations': { get: op({summary:'Listar reservas propias o autorizadas',permission:'reservations.read_own o reservations.read_all',result:object({})}),post:op({summary:'Solicitar reserva',permission:'reservations.create',status:'201',request:object({}),result:object({})}) },
  ...Object.fromEntries(['approve','reject','cancel','finish'].map(action => [`/api/reservations/{id}/${action}`,{post:op({summary:`Transición de reserva: ${action}`,permission:'permiso de transición y propiedad cuando corresponda',params:[id],result:object({})})}])),
  ...Object.fromEntries(['equipment','components'].map(resource => [`/api/${resource}`,{get:op({summary:`Listar ${resource}`,permission:`${resource}.read`,result:object({})}),post:op({summary:`Registrar ${resource}`,permission:`${resource}.manage`,status:'201',request:object({}),result:object({})})}])),
  ...Object.fromEntries(['equipment','components'].map(resource => [`/api/${resource}/{id}`,{patch:op({summary:`Actualizar ${resource}`,permission:`${resource}.manage`,params:[id],request:object({}),result:object({})})}])),
  '/api/inventory/movements': { get:op({summary:'Listar movimientos',permission:'components.manage',result:object({})}),post:op({summary:'Registrar movimiento',permission:'components.manage',status:'201',request:object({}),result:object({})}) },
  '/api/loans': {get:op({summary:'Listar préstamos autorizados',permission:'loans.read_own o loans.read_all',result:object({})}),post:op({summary:'Solicitar préstamo',permission:'loans.create',status:'201',request:object({}),result:object({})})},
  ...Object.fromEntries(['approve','reject','deliver','cancel','returns'].map(action=>[`/api/loans/{id}/${action}`,{post:op({summary:`Operación de préstamo: ${action}`,permission:'permiso de operación y propiedad cuando corresponda',params:[id],request:object({}),result:object({})})}])),
  '/api/dashboard': {get:op({summary:'Indicadores autorizados',permission:'dashboard.read',result:object({})})},
  '/api/returns': {get:op({summary:'Historial de devoluciones',permission:'returns.register',result:object({})})},
  '/api/reports/{type}': {get:op({summary:'Consultar reporte',permission:'reports.read',result:object({})})},
  '/api/reports/{type}/csv': {get:op({summary:'Exportar reporte CSV',permission:'reports.read',result:{type:'string'}})},
  '/api/audit': {get:op({summary:'Consultar auditoría',permission:'audit.read',result:object({})})},
});
