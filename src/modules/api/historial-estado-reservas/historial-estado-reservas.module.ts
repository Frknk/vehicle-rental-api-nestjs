import { Module } from '@nestjs/common';
import { HistorialEstadoReservasDbModule } from '../../database/historial-estado-reservas.db.module';
import { HistorialEstadoReservasService } from './historial-estado-reservas.service';
import { HistorialEstadoReservasController } from './historial-estado-reservas.controller';

@Module({
  imports: [HistorialEstadoReservasDbModule],
  controllers: [HistorialEstadoReservasController],
  providers: [HistorialEstadoReservasService],
  exports: [HistorialEstadoReservasService],
})
export class HistorialEstadoReservasModule {}
