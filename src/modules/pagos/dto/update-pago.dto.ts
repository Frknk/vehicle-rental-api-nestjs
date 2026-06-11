import { IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdatePagoDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  monto?: number;

  @IsString()
  @IsOptional()
  estado_pago?: string;

  @IsString()
  @IsOptional()
  transaccion_referencia?: string;

  @IsString()
  @IsOptional()
  metodo_pago?: string;
}
