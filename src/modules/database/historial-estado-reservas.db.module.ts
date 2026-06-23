import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialEstadoReserva } from 'src/database/entities/historial-estado-reserva.entity';
import { HistorialEstadoReservasRepository } from './historial-estado-reservas.repository';

@Module({
  imports: [TypeOrmModule.forFeature([HistorialEstadoReserva])],
  providers: [HistorialEstadoReservasRepository],
  exports: [HistorialEstadoReservasRepository],
})
export class HistorialEstadoReservasDbModule {}
