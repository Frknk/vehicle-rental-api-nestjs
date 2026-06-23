import { Module } from '@nestjs/common';
import { IncidenciasDbModule } from '../../database/incidencias.db.module';
import { IncidenciasService } from './incidencias.service';
import { IncidenciasController } from './incidencias.controller';

@Module({
  imports: [IncidenciasDbModule],
  controllers: [IncidenciasController],
  providers: [IncidenciasService],
  exports: [IncidenciasService],
})
export class IncidenciasModule {}
