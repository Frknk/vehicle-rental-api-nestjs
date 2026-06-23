import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialEstadoAlquiler } from 'src/database/entities/historial-estado-alquiler.entity';
import { HistorialEstadoAlquileresRepository } from './historial-estado-alquileres.repository';

@Module({
  imports: [TypeOrmModule.forFeature([HistorialEstadoAlquiler])],
  providers: [HistorialEstadoAlquileresRepository],
  exports: [HistorialEstadoAlquileresRepository],
})
export class HistorialEstadoAlquileresDbModule {}
