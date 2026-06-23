import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalificacionAlquiler } from 'src/database/entities/calificacion-alquiler.entity';
import { CalificacionesRepository } from './calificaciones.repository';

@Module({
  imports: [TypeOrmModule.forFeature([CalificacionAlquiler])],
  providers: [CalificacionesRepository],
  exports: [CalificacionesRepository],
})
export class CalificacionesDbModule {}
