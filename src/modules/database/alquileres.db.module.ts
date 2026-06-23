import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { HistorialEstadoAlquiler } from 'src/database/entities/historial-estado-alquiler.entity';
import { Reserva } from 'src/database/entities/reserva.entity';
import { AlquileresRepository } from './alquileres.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alquiler, HistorialEstadoAlquiler, Reserva]),
  ],
  providers: [AlquileresRepository],
  exports: [AlquileresRepository],
})
export class AlquileresDbModule {}
