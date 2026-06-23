import { IsString, IsNotEmpty } from 'class-validator';

export class CreatePagoPenalidadDto {
  @IsString()
  @IsNotEmpty()
  metodo_pago: string;
}
