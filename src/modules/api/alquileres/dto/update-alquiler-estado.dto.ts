import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  IsArray,
  ValidateNested,
  MaxLength,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class EntregaFotoDto {
  @IsString()
  @MaxLength(50)
  tipo_foto: string;

  @IsString()
  @MaxLength(500)
  url: string;
}

export class EntregarAlquilerDto {
  @IsInt()
  @Min(0)
  kilometraje_inicial: number;

  @IsInt()
  @Min(0)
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

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => EntregaFotoDto)
  fotos?: EntregaFotoDto[];
}

export class DevolucionFotoDto {
  @IsString()
  @MaxLength(50)
  tipo_foto: string;

  @IsString()
  @MaxLength(500)
  url: string;
}

export class DevolverAlquilerDto {
  @IsInt()
  @Min(0)
  kilometraje_final: number;

  @IsInt()
  @Min(0)
  combustible_final_pct: number;

  @IsOptional()
  @IsBoolean()
  limpio?: boolean;

  @IsOptional()
  @IsBoolean()
  sin_danos_visibles?: boolean;

  @IsOptional()
  @IsBoolean()
  llanta_repuesto?: boolean;

  @IsOptional()
  @IsBoolean()
  gata?: boolean;

  @IsOptional()
  @IsBoolean()
  llave_ruedas?: boolean;

  @IsOptional()
  @IsBoolean()
  triangulo_seguridad?: boolean;

  @IsOptional()
  @IsBoolean()
  extintor?: boolean;

  @IsOptional()
  @IsBoolean()
  botiquin?: boolean;

  @IsOptional()
  @IsBoolean()
  danos_detectados?: boolean;

  @IsOptional()
  @IsBoolean()
  combustible_menor_detectado?: boolean;

  @IsOptional()
  @IsBoolean()
  requiere_limpieza?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  observaciones?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => DevolucionFotoDto)
  fotos?: DevolucionFotoDto[];
}

export class AnularAlquilerDto {
  @IsString()
  @IsOptional()
  @MaxLength(500)
  motivo?: string;
}
