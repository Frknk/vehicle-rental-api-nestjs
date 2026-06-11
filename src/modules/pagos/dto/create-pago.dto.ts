import {
  IsUUID,
  IsNumber,
  IsString,
  IsNotEmpty,
  IsOptional,
  Min,
  MaxLength,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePagoDto {
  @IsUUID()
  alquiler_id: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  monto: number;

  @IsString()
  @IsNotEmpty()
  metodo_pago: string;

  @IsString()
  @IsOptional()
  @IsIn(['RESERVA', 'SALDO', 'PENALIDAD', 'REEMBOLSADO'])
  tipo_pago?: string;

  @IsString()
  @IsOptional()
  transaccion_referencia?: string;
}
