import {
  IsUUID,
  IsInt,
  Min,
  IsOptional,
  IsString,
  MaxLength,
  IsBoolean,
} from 'class-validator';

export class UpdateEntregaDto {
  @IsUUID()
  @IsOptional()
  alquiler_id?: string;

  @IsUUID()
  @IsOptional()
  empleado_id?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  kilometraje_inicial?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  combustible_inicial_pct?: number;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  observaciones?: string;

  @IsOptional()
  @IsBoolean()
  firma_cliente?: boolean;

  @IsOptional()
  @IsBoolean()
  firma_empleado?: boolean;
}
