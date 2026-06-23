import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { IsPeruvianDateTime } from 'src/common/validators/is-peruvian-datetime.validator';
import { IsPeruvianDateOnly } from 'src/common/validators/is-peruvian-date-only.validator';
import {
  transformPeruvianDateOnly,
  transformPeruvianDateTime,
} from 'src/common/helpers/date-utils';

export class ReservaServicioItemDto {
  @IsUUID()
  servicio_adicional_id: string;

  @IsInt()
  @Min(1)
  cantidad: number;
}

export class ReservaConductorDto {
  @IsString()
  @MaxLength(100)
  nombres: string;

  @IsString()
  @MaxLength(20)
  dni: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio?: number;
}

export class CreateReservaDto {
  @IsOptional()
  @IsUUID()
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
    transformPeruvianDateTime({ value, obj, key: 'fecha_inicio' }),
  )
  fecha_inicio?: Date;

  @IsPeruvianDateOnly()
  @Transform(({ value, obj }) =>
    transformPeruvianDateOnly({ value, obj, key: 'fecha_fin' }),
  )
  fecha_fin: Date;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ReservaServicioItemDto)
  servicios_adicionales?: ReservaServicioItemDto[];

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ReservaConductorDto)
  conductores_adicionales?: ReservaConductorDto[];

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
