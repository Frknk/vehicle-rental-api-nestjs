import {
  IsUUID,
  IsInt,
  Min,
  IsOptional,
  IsString,
  MaxLength,
  IsBoolean,
} from 'class-validator';

export class CreateEntregaDto {
  @IsUUID()
  alquiler_id: string;

  @IsUUID()
  empleado_id: string;

  @IsInt()
  @Min(0)
  kilometraje_inicial: number;

  @IsInt()
  @Min(0)
  @MaxLength(100)
  combustible_inicial_pct: number;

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
