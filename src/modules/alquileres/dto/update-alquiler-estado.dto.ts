import {
  IsOptional,
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  IsUUID,
  IsArray,
  ValidateNested,
  MaxLength,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

class AccesorioDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre_accesorio: string;

  @IsOptional()
  @IsBoolean()
  presente?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  observacion?: string;
}

class FotoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tipo_foto: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  url: string;
}

class InspeccionEntregaDto {
  @IsInt()
  @Min(0)
  kilometraje: number;

  @IsString()
  nivel_combustible: string;

  @IsString()
  @IsOptional()
  estado_carroceria?: string;

  @IsString()
  @IsOptional()
  estado_interior?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AccesorioDto)
  accesorios?: AccesorioDto[];

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FotoDto)
  fotos?: FotoDto[];
}

export class EntregarAlquilerDto {
  @ValidateNested()
  @Type(() => InspeccionEntregaDto)
  inspeccion: InspeccionEntregaDto;

  @IsUUID()
  @IsOptional()
  pago_id?: string;
}

class InspeccionDevolucionDto {
  @IsInt()
  @Min(0)
  kilometraje: number;

  @IsString()
  nivel_combustible: string;

  @IsString()
  @IsOptional()
  estado_carroceria?: string;

  @IsString()
  @IsOptional()
  estado_interior?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  observaciones?: string;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => AccesorioDto)
  accesorios?: AccesorioDto[];

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => FotoDto)
  fotos?: FotoDto[];
}

class DanoReportDto {
  @IsString()
  @MaxLength(500)
  descripcion: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  costo: number;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  foto_url?: string;
}

export class DevolverAlquilerDto {
  @ValidateNested()
  @Type(() => InspeccionDevolucionDto)
  inspeccion: InspeccionDevolucionDto;

  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => DanoReportDto)
  danos?: DanoReportDto[];
}

export class AnularAlquilerDto {
  @IsString()
  @IsOptional()
  @MaxLength(500)
  motivo?: string;
}
