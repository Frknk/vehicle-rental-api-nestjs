import { Module } from '@nestjs/common';
import { DevolucionesDbModule } from '../../database/devoluciones.db.module';
import { DevolucionesService } from './devoluciones.service';
import { DevolucionesController } from './devoluciones.controller';

@Module({
  imports: [DevolucionesDbModule],
  controllers: [DevolucionesController],
  providers: [DevolucionesService],
  exports: [DevolucionesService],
})
export class DevolucionesModule {}
