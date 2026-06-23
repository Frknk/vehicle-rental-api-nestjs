import { Module } from '@nestjs/common';
import { CalificacionesDbModule } from '../../database/calificaciones.db.module';
import { CalificacionesService } from './calificaciones.service';
import { CalificacionesController } from './calificaciones.controller';

@Module({
  imports: [CalificacionesDbModule],
  controllers: [CalificacionesController],
  providers: [CalificacionesService],
  exports: [CalificacionesService],
})
export class CalificacionesModule {}
