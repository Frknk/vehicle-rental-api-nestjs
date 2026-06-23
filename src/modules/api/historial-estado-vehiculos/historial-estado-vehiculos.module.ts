import { Module } from '@nestjs/common';
import { HistorialEstadoVehiculosDbModule } from '../../database/historial-estado-vehiculos.db.module';
import { HistorialEstadoVehiculosService } from './historial-estado-vehiculos.service';
import { HistorialEstadoVehiculosController } from './historial-estado-vehiculos.controller';

@Module({
  imports: [HistorialEstadoVehiculosDbModule],
  controllers: [HistorialEstadoVehiculosController],
  providers: [HistorialEstadoVehiculosService],
  exports: [HistorialEstadoVehiculosService],
})
export class HistorialEstadoVehiculosModule {}
