import { Module } from '@nestjs/common';
import { AlquileresDbModule } from 'src/modules/database/alquileres.db.module';
import { EntregasDbModule } from 'src/modules/database/entregas.db.module';
import { DevolucionesDbModule } from 'src/modules/database/devoluciones.db.module';
import { CargosAdicionalesDbModule } from 'src/modules/database/cargos-adicionales.db.module';
import { LiquidacionesDbModule } from 'src/modules/database/liquidaciones.db.module';
import { TareasOperativasDbModule } from 'src/modules/database/tareas-operativas.db.module';
import { VehiculosDbModule } from 'src/modules/database/vehiculos.db.module';
import { HistorialEstadoReservasDbModule } from 'src/modules/database/historial-estado-reservas.db.module';
import { HistorialEstadoVehiculosDbModule } from 'src/modules/database/historial-estado-vehiculos.db.module';
import { AlquileresService } from './alquileres.service';
import { AlquileresController } from './alquileres.controller';

@Module({
  imports: [
    AlquileresDbModule,
    EntregasDbModule,
    DevolucionesDbModule,
    CargosAdicionalesDbModule,
    LiquidacionesDbModule,
    TareasOperativasDbModule,
    VehiculosDbModule,
    HistorialEstadoReservasDbModule,
    HistorialEstadoVehiculosDbModule,
  ],
  controllers: [AlquileresController],
  providers: [AlquileresService],
  exports: [AlquileresService],
})
export class AlquileresModule {}
