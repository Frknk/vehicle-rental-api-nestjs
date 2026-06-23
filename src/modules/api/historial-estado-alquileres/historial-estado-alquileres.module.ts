import { Module } from '@nestjs/common';
import { HistorialEstadoAlquileresDbModule } from '../../database/historial-estado-alquileres.db.module';
import { HistorialEstadoAlquileresService } from './historial-estado-alquileres.service';
import { HistorialEstadoAlquileresController } from './historial-estado-alquileres.controller';

@Module({
  imports: [HistorialEstadoAlquileresDbModule],
  controllers: [HistorialEstadoAlquileresController],
  providers: [HistorialEstadoAlquileresService],
  exports: [HistorialEstadoAlquileresService],
})
export class HistorialEstadoAlquileresModule {}
