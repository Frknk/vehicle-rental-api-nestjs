export const PermisosCodigo = {
  Empresa: {
    View: 'empresa:view',
    Create: 'empresa:create',
    Update: 'empresa:update',
    Delete: 'empresa:delete',
  },
  User: {
    View: 'user:view',
    Create: 'user:create',
    Update: 'user:update',
    Delete: 'user:delete',
  },
  Perfil: {
    View: 'perfil:view',
    Update: 'perfil:update',
  },
  Rol: {
    View: 'rol:view',
  },
} as const;

export type PermisoCodigo =
  (typeof PermisosCodigo)[keyof typeof PermisosCodigo][keyof (typeof PermisosCodigo)[keyof typeof PermisosCodigo]];

export const MODULOS_SEED = [
  { codigo: 'EMPRESAS', nombre: 'Empresas', descripcion: 'Gestión de empresas' },
  { codigo: 'USUARIOS', nombre: 'Usuarios', descripcion: 'Cuentas y acceso' },
  { codigo: 'PERFILES', nombre: 'Perfiles', descripcion: 'Información personal' },
  { codigo: 'ROLES', nombre: 'Roles', descripcion: 'Catálogo de roles' },
] as const;

export const PERMISOS_SEED: Array<{
  codigo: string;
  moduloCodigo: string;
  accion: string;
  descripcion: string;
}> = [
  { codigo: PermisosCodigo.Empresa.View, moduloCodigo: 'EMPRESAS', accion: 'view', descripcion: 'Ver empresas' },
  { codigo: PermisosCodigo.Empresa.Create, moduloCodigo: 'EMPRESAS', accion: 'create', descripcion: 'Crear empresa' },
  { codigo: PermisosCodigo.Empresa.Update, moduloCodigo: 'EMPRESAS', accion: 'update', descripcion: 'Editar empresa' },
  { codigo: PermisosCodigo.Empresa.Delete, moduloCodigo: 'EMPRESAS', accion: 'delete', descripcion: 'Eliminar empresa' },
  { codigo: PermisosCodigo.User.View, moduloCodigo: 'USUARIOS', accion: 'view', descripcion: 'Ver usuarios' },
  { codigo: PermisosCodigo.User.Create, moduloCodigo: 'USUARIOS', accion: 'create', descripcion: 'Crear usuarios' },
  { codigo: PermisosCodigo.User.Update, moduloCodigo: 'USUARIOS', accion: 'update', descripcion: 'Editar usuarios' },
  { codigo: PermisosCodigo.User.Delete, moduloCodigo: 'USUARIOS', accion: 'delete', descripcion: 'Eliminar usuarios' },
  { codigo: PermisosCodigo.Perfil.View, moduloCodigo: 'PERFILES', accion: 'view', descripcion: 'Ver perfiles' },
  { codigo: PermisosCodigo.Perfil.Update, moduloCodigo: 'PERFILES', accion: 'update', descripcion: 'Editar perfiles' },
  { codigo: PermisosCodigo.Rol.View, moduloCodigo: 'ROLES', accion: 'view', descripcion: 'Ver roles' },
];

import { RolesEnum } from 'src/modules/roles/enum/roles.enum';

export const PERMISOS_POR_ROL: Record<string, string[]> = {
  [RolesEnum.ADMIN]: [
    PermisosCodigo.Empresa.View,
    PermisosCodigo.Empresa.Create,
    PermisosCodigo.Empresa.Update,
    PermisosCodigo.User.View,
    PermisosCodigo.User.Create,
    PermisosCodigo.User.Update,
    PermisosCodigo.User.Delete,
    PermisosCodigo.Perfil.View,
    PermisosCodigo.Perfil.Update,
  ],
  [RolesEnum.EMPLEADO]: [
    PermisosCodigo.Empresa.View,
    PermisosCodigo.Perfil.View,
    PermisosCodigo.Perfil.Update,
  ],
  [RolesEnum.CLIENTE]: [
    PermisosCodigo.Empresa.View,
  ],
};
