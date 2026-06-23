import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncidenciaAlquiler } from 'src/database/entities/incidencia-alquiler.entity';
import { IncidenciasRepository } from './incidencias.repository';

@Module({
  imports: [TypeOrmModule.forFeature([IncidenciaAlquiler])],
  providers: [IncidenciasRepository],
  exports: [IncidenciasRepository],
})
export class IncidenciasDbModule {}
