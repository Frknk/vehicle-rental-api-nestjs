import { Module } from '@nestjs/common';
import { VehiculoEstadoOperativoDbModule } from '../../database/vehiculo-estado-operativo.db.module';
import { VehiculoEstadoOperativoService } from './vehiculo-estado-operativo.service';
import { VehiculoEstadoOperativoController } from './vehiculo-estado-operativo.controller';

@Module({
  imports: [VehiculoEstadoOperativoDbModule],
  controllers: [VehiculoEstadoOperativoController],
  providers: [VehiculoEstadoOperativoService],
  exports: [VehiculoEstadoOperativoService],
})
export class VehiculoEstadoOperativoModule {}
