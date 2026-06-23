import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pago } from 'src/database/entities/pago.entity';
import { Reserva } from 'src/database/entities/reserva.entity';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { User } from 'src/database/entities/user.entity';
import { PagosRepository } from './pagos.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Pago, Reserva, Alquiler, User])],
  providers: [PagosRepository],
  exports: [PagosRepository],
})
export class PagosDbModule {}
