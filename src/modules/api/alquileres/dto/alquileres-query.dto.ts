import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { Transform, TransformFnParams } from 'class-transformer';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AlquilerEstado } from 'src/database/entities/alquiler.entity';
import { IsPeruvianDateTime } from 'src/common/validators/is-peruvian-datetime.validator';
import { transformPeruvianDateTime } from 'src/common/helpers/date-utils';

export class AlquileresQueryDto extends PaginationQueryDto {
  @IsUUID()
  @IsOptional()
  cliente_id?: string;

  @IsUUID()
  @IsOptional()
  vehiculo_id?: string;

  @IsUUID()
  @IsOptional()
  sucursal_id?: string;

  @IsEnum(AlquilerEstado)
  @IsOptional()
  estado?: AlquilerEstado;

  @IsPeruvianDateTime()
  @IsOptional()
  @Transform(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    ({ value, obj }: TransformFnParams) =>
      transformPeruvianDateTime({ value, obj, key: 'fecha_desde' }),
  )
  fecha_desde?: Date;

  @IsPeruvianDateTime()
  @IsOptional()
  @Transform(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    ({ value, obj }: TransformFnParams) =>
      transformPeruvianDateTime({ value, obj, key: 'fecha_hasta' }),
  )
  fecha_hasta?: Date;
}
