import { IsUUID } from 'class-validator';

export class AssignSucursalDto {
  @IsUUID('all', { message: 'sucursal_id debe ser un UUID válido' })
  sucursal_id: string;
}
