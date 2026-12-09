export interface RoleSummary {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentCode: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  roles: { role: RoleSummary }[];
}
export interface Profile extends User {
  permissions: string[];
}
export interface TokenResponse {
  accessToken: string;
  expiresIn: number;
}
export interface Permission {
  id: string;
  name: string;
  code: string;
  description: string;
  module: string;
}
export interface Role extends RoleSummary {
  description: string;
  createdAt: string;
  updatedAt: string;
  permissions: {
    roleId: string;
    permissionId: string;
    permission: Permission;
  }[];
}
