import { Module } from '@nestjs/common';
import { IncidenciaFotosDbModule } from '../../database/incidencia-fotos.db.module';
import { IncidenciaFotosService } from './incidencia-fotos.service';
import { IncidenciaFotosController } from './incidencia-fotos.controller';

@Module({
  imports: [IncidenciaFotosDbModule],
  controllers: [IncidenciaFotosController],
  providers: [IncidenciaFotosService],
  exports: [IncidenciaFotosService],
})
export class IncidenciaFotosModule {}
