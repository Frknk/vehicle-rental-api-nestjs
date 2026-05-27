import { SetMetadata } from '@nestjs/common';

export const PERMISOS_REQUERIDOS_KEY = 'permisos_requeridos';

export const Requiere = (...permisos: string[]) =>
  SetMetadata(PERMISOS_REQUERIDOS_KEY, permisos);
