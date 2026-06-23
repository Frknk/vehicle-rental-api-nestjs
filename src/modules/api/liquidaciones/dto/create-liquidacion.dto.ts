import {
  IsUUID,
  IsOptional,
  IsString,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLiquidacionDto {
  @IsUUID()
  alquiler_id: string;

  @IsUUID()
  reserva_id: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  monto_total_reserva?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  monto_cargos_adicionales?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  monto_pagado_total?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  saldo_final?: number;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  estado?: string;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  observaciones?: string;
}
