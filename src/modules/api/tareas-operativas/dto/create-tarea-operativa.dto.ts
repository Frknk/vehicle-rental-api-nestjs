import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsDateString,
} from 'class-validator';

export class CreateTareaOperativaDto {
  @IsUUID()
  vehiculo_id: string;

  @IsUUID()
  @IsOptional()
  alquiler_id?: string;

  @IsUUID()
  sucursal_id: string;

  @IsString()
  @IsNotEmpty({ message: 'El tipo de tarea es obligatorio' })
  @MaxLength(30)
  tipo_tarea: string;

  @IsString()
  @IsOptional()
  @MaxLength(700)
  descripcion?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  estado?: string;

  @IsUUID()
  @IsOptional()
  asignado_a_id?: string;

  @IsDateString()
  @IsOptional()
  fecha_programada?: string;

  @IsDateString()
  @IsOptional()
  fecha_inicio?: string;

  @IsDateString()
  @IsOptional()
  fecha_fin?: string;
}
