import { IsUUID, IsInt, Min } from 'class-validator';

export class AdicionalItemDto {
  @IsUUID()
  servicio_adicional_id: string;

  @IsInt()
  @Min(1)
  cantidad: number;
}

export class CreateAlquilerDto {
  @IsUUID()
  reserva_id: string;
}
