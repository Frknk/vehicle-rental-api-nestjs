import { IsUUID, IsString, MaxLength } from 'class-validator';

export class CreateClienteBloqueadoDto {
  @IsUUID()
  cliente_id: string;

  @IsString()
  @MaxLength(500)
  motivo: string;
}
