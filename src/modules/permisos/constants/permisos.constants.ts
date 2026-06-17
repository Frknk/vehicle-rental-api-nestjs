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
  Sucursal: {
    View: 'sucursal:view',
    Create: 'sucursal:create',
    Update: 'sucursal:update',
    Delete: 'sucursal:delete',
  },
  CategoriaVehiculo: {
    View: 'categoria-vehiculo:view',
    Create: 'categoria-vehiculo:create',
    Update: 'categoria-vehiculo:update',
    Delete: 'categoria-vehiculo:delete',
  },
  Vehiculo: {
    View: 'vehiculo:view',
    Create: 'vehiculo:create',
    Update: 'vehiculo:update',
    Delete: 'vehiculo:delete',
  },
} as const;

export type PermisoCodigo =
  (typeof PermisosCodigo)[keyof typeof PermisosCodigo][keyof (typeof PermisosCodigo)[keyof typeof PermisosCodigo]];

export const MODULOS_SEED = [
  {
    codigo: 'EMPRESAS',
    nombre: 'Empresas',
    descripcion: 'Gestión de empresas',
  },
  { codigo: 'USUARIOS', nombre: 'Usuarios', descripcion: 'Cuentas y acceso' },
  {
    codigo: 'PERFILES',
    nombre: 'Perfiles',
    descripcion: 'Información personal',
  },
  { codigo: 'ROLES', nombre: 'Roles', descripcion: 'Catálogo de roles' },
  {
    codigo: 'SUCURSALES',
    nombre: 'Sucursales',
    descripcion: 'Oficinas físicas',
  },
  {
    codigo: 'CATEGORIAS_VEHICULOS',
    nombre: 'Categorías de vehículos',
    descripcion: 'Catálogo global de categorías',
  },
  {
    codigo: 'VEHICULOS',
    nombre: 'Vehículos',
    descripcion: 'Flota de alquiler',
  },
] as const;

export const PERMISOS_SEED: Array<{
  codigo: string;
  moduloCodigo: string;
  accion: string;
  descripcion: string;
}> = [
  {
    codigo: PermisosCodigo.Empresa.View,
    moduloCodigo: 'EMPRESAS',
    accion: 'view',
    descripcion: 'Ver empresas',
  },
  {
    codigo: PermisosCodigo.Empresa.Create,
    moduloCodigo: 'EMPRESAS',
    accion: 'create',
    descripcion: 'Crear empresa',
  },
  {
    codigo: PermisosCodigo.Empresa.Update,
    moduloCodigo: 'EMPRESAS',
    accion: 'update',
    descripcion: 'Editar empresa',
  },
  {
    codigo: PermisosCodigo.Empresa.Delete,
    moduloCodigo: 'EMPRESAS',
    accion: 'delete',
    descripcion: 'Eliminar empresa',
  },
  {
    codigo: PermisosCodigo.User.View,
    moduloCodigo: 'USUARIOS',
    accion: 'view',
    descripcion: 'Ver usuarios',
  },
  {
    codigo: PermisosCodigo.User.Create,
    moduloCodigo: 'USUARIOS',
    accion: 'create',
    descripcion: 'Crear usuarios',
  },
  {
    codigo: PermisosCodigo.User.Update,
    moduloCodigo: 'USUARIOS',
    accion: 'update',
    descripcion: 'Editar usuarios',
  },
  {
    codigo: PermisosCodigo.User.Delete,
    moduloCodigo: 'USUARIOS',
    accion: 'delete',
    descripcion: 'Eliminar usuarios',
  },
  {
    codigo: PermisosCodigo.Perfil.View,
    moduloCodigo: 'PERFILES',
    accion: 'view',
    descripcion: 'Ver perfiles',
  },
  {
    codigo: PermisosCodigo.Perfil.Update,
    moduloCodigo: 'PERFILES',
    accion: 'update',
    descripcion: 'Editar perfiles',
  },
  {
    codigo: PermisosCodigo.Rol.View,
    moduloCodigo: 'ROLES',
    accion: 'view',
    descripcion: 'Ver roles',
  },
  {
    codigo: PermisosCodigo.Sucursal.View,
    moduloCodigo: 'SUCURSALES',
    accion: 'view',
    descripcion: 'Ver sucursales',
  },
  {
    codigo: PermisosCodigo.Sucursal.Create,
    moduloCodigo: 'SUCURSALES',
    accion: 'create',
    descripcion: 'Crear sucursales',
  },
  {
    codigo: PermisosCodigo.Sucursal.Update,
    moduloCodigo: 'SUCURSALES',
    accion: 'update',
    descripcion: 'Editar sucursales',
  },
  {
    codigo: PermisosCodigo.Sucursal.Delete,
    moduloCodigo: 'SUCURSALES',
    accion: 'delete',
    descripcion: 'Eliminar sucursales',
  },
  {
    codigo: PermisosCodigo.CategoriaVehiculo.View,
    moduloCodigo: 'CATEGORIAS_VEHICULOS',
    accion: 'view',
    descripcion: 'Ver categorías',
  },
  {
    codigo: PermisosCodigo.CategoriaVehiculo.Create,
    moduloCodigo: 'CATEGORIAS_VEHICULOS',
    accion: 'create',
    descripcion: 'Crear categorías',
  },
  {
    codigo: PermisosCodigo.CategoriaVehiculo.Update,
    moduloCodigo: 'CATEGORIAS_VEHICULOS',
    accion: 'update',
    descripcion: 'Editar categorías',
  },
  {
    codigo: PermisosCodigo.CategoriaVehiculo.Delete,
    moduloCodigo: 'CATEGORIAS_VEHICULOS',
    accion: 'delete',
    descripcion: 'Eliminar categorías',
  },
  {
    codigo: PermisosCodigo.Vehiculo.View,
    moduloCodigo: 'VEHICULOS',
    accion: 'view',
    descripcion: 'Ver vehículos',
  },
  {
    codigo: PermisosCodigo.Vehiculo.Create,
    moduloCodigo: 'VEHICULOS',
    accion: 'create',
    descripcion: 'Crear vehículos',
  },
  {
    codigo: PermisosCodigo.Vehiculo.Update,
    moduloCodigo: 'VEHICULOS',
    accion: 'update',
    descripcion: 'Editar vehículos',
  },
  {
    codigo: PermisosCodigo.Vehiculo.Delete,
    moduloCodigo: 'VEHICULOS',
    accion: 'delete',
    descripcion: 'Eliminar vehículos',
  },
];

import { RolesEnum } from 'src/modules/roles/enum/roles.enum';

export const PERMISOS_POR_ROL: Record<string, string[]> = {
  [RolesEnum.ADMIN]: [
    PermisosCodigo.Empresa.View,
    PermisosCodigo.Empresa.Update,
    PermisosCodigo.User.View,
    PermisosCodigo.User.Create,
    PermisosCodigo.User.Update,
    PermisosCodigo.User.Delete,
    PermisosCodigo.Perfil.View,
    PermisosCodigo.Perfil.Update,
    PermisosCodigo.Sucursal.View,
    PermisosCodigo.Sucursal.Create,
    PermisosCodigo.Sucursal.Update,
    PermisosCodigo.Sucursal.Delete,
    PermisosCodigo.CategoriaVehiculo.View,
    PermisosCodigo.Vehiculo.View,
    PermisosCodigo.Vehiculo.Create,
    PermisosCodigo.Vehiculo.Update,
    PermisosCodigo.Vehiculo.Delete,
  ],
  [RolesEnum.EMPLEADO]: [
    PermisosCodigo.Empresa.View,
    PermisosCodigo.Perfil.View,
    PermisosCodigo.Perfil.Update,
    PermisosCodigo.Sucursal.View,
    PermisosCodigo.CategoriaVehiculo.View,
    PermisosCodigo.Vehiculo.View,
    PermisosCodigo.Vehiculo.Update,
  ],
  [RolesEnum.CLIENTE]: [
    PermisosCodigo.Perfil.View,
    PermisosCodigo.Perfil.Update,
    PermisosCodigo.Vehiculo.View,
  ],
};
