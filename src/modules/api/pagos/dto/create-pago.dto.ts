import {
  IsUUID,
  IsNumber,
  IsString,
  IsNotEmpty,
  IsOptional,
  Min,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePagoDto {
  @IsOptional()
  @IsUUID()
  alquiler_id?: string;

  @IsOptional()
  @IsUUID()
  reserva_id?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  monto?: number;

  @IsString()
  @IsNotEmpty()
  metodo_pago: string;

  @IsString()
  @IsOptional()
  @IsIn(['RESERVA', 'SALDO', 'PENALIDAD', 'CARGO_ADICIONAL', 'REEMBOLSADO'])
  tipo_pago?: string;

  @IsString()
  @IsOptional()
  transaccion_referencia?: string;
}
