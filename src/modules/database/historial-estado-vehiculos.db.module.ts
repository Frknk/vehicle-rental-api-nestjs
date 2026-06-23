import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialEstadoVehiculo } from 'src/database/entities/historial-estado-vehiculo.entity';
import { HistorialEstadoVehiculosRepository } from './historial-estado-vehiculos.repository';

@Module({
  imports: [TypeOrmModule.forFeature([HistorialEstadoVehiculo])],
  providers: [HistorialEstadoVehiculosRepository],
  exports: [HistorialEstadoVehiculosRepository],
})
export class HistorialEstadoVehiculosDbModule {}
