import {
  IsUUID,
  IsDateString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsInt,
  Min,
  IsString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AdicionalItemDto {
  @IsUUID()
  servicio_adicional_id: string;

  @IsInt()
  @Min(1)
  cantidad: number;
}

export class CreateAlquilerDto {
  @IsUUID()
  @IsOptional()
  cliente_id?: string;

  @IsUUID()
  vehiculo_id: string;

  @IsUUID()
  sucursal_recojo_id: string;

  @IsUUID()
  sucursal_devolucion_id: string;

  @IsDateString()
  fecha_inicio_programada: string;

  @IsDateString()
  fecha_fin_programada: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AdicionalItemDto)
  servicios_adicionales?: AdicionalItemDto[];

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;

  @IsString()
  @IsOptional()
  metodo_pago?: string;

  @IsString()
  @IsOptional()
  transaccion_referencia?: string;
}
