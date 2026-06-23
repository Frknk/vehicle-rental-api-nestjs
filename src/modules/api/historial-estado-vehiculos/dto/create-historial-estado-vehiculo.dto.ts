import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsDateString,
} from 'class-validator';

export class CreateHistorialEstadoVehiculoDto {
  @IsUUID()
  vehiculo_id: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  estado_anterior?: string;

  @IsString()
  @IsNotEmpty({ message: 'El estado nuevo es obligatorio' })
  @MaxLength(30)
  estado_nuevo: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  motivo?: string;

  @IsUUID()
  @IsOptional()
  usuario_id?: string;

  @IsDateString()
  @IsOptional()
  fecha_cambio?: string;
}
