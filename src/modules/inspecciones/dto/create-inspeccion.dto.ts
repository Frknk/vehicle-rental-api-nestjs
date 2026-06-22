import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  Min,
  IsUUID,
  MaxLength,
  IsArray,
  ValidateNested,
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

export class CreateInspeccionDto {
  @IsUUID()
  alquiler_id: string;

  @IsString()
  @IsNotEmpty()
  tipo_inspeccion: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  kilometraje: number;

  @IsString()
  @IsNotEmpty()
  nivel_combustible: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  estado_carroceria?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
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
