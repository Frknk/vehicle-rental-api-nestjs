import {
  IsUUID,
  IsOptional,
  IsArray,
  ValidateNested,
  IsInt,
  Min,
  IsString,
  MaxLength,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { IsPeruvianDateTime } from 'src/common/validators/is-peruvian-datetime.validator';
import { IsPeruvianDateOnly } from 'src/common/validators/is-peruvian-date-only.validator';
import {
  transformPeruvianDateTime,
  transformPeruvianDateOnly,
} from 'src/common/helpers/date-utils';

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

  @IsPeruvianDateTime()
  @IsOptional()
  @Transform(({ value, obj }) =>
    transformPeruvianDateTime({ value, obj, key: 'fecha_inicio_programada' }),
  )
  fecha_inicio_programada?: Date;

  @IsPeruvianDateOnly()
  @Transform(({ value, obj }) =>
    transformPeruvianDateOnly({ value, obj, key: 'fecha_fin_programada' }),
  )
  fecha_fin_programada: Date;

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
