import { RolesEnum } from 'src/modules/roles/enum/roles.enum';

export interface AuthUser {
  id: string;
  email: string;
  roleId: string;
  role: RolesEnum;
  empresaId: string | null;
  sucursalId: string | null;
  sucursalIds?: string[];
  permissions: string[];
}

export interface JwtPayload {
  sub: string;
  email: string;
  roleId: string;
  role: RolesEnum;
  empresaId: string | null;
  sucursalId: string | null;
}
