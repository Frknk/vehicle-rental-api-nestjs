import { IsOptional, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

export class SucursalesQueryDto extends PaginationQueryDto {
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsUUID('all')
  @IsOptional()
  empresa_id?: string;
}
