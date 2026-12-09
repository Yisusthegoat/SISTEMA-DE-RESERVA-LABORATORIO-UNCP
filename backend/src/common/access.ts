export const permissionCodes = [
  'dashboard.read','users.read','users.create','users.update','users.activate','users.deactivate',
  'roles.read','roles.manage','permissions.read','permissions.manage','laboratories.read','laboratories.manage',
  'equipment.read','equipment.manage','components.read','components.manage','reservations.read_own',
  'reservations.read_all','reservations.create','reservations.cancel_own','reservations.approve','reservations.reject',
  'loans.read_own','loans.read_all','loans.create','loans.cancel_own','loans.approve','loans.reject','loans.deliver',
  'returns.register','reports.read','audit.read',
] as const;
export type PermissionCode = typeof permissionCodes[number];
export const rolePermissions: Record<string, readonly PermissionCode[]> = {
  ADMIN: permissionCodes,
  LAB_MANAGER: ['dashboard.read','laboratories.read','laboratories.manage','equipment.read','equipment.manage','components.read','components.manage','reservations.read_all','reservations.approve','reservations.reject','loans.read_all','loans.approve','loans.reject','loans.deliver','returns.register','reports.read'],
  STUDENT: ['dashboard.read','laboratories.read','equipment.read','components.read','reservations.read_own','reservations.create','reservations.cancel_own','loans.read_own','loans.create','loans.cancel_own'],
};
