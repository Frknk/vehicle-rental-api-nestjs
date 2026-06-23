import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncidenciaFoto } from 'src/database/entities/incidencia-foto.entity';
import { IncidenciaFotosRepository } from './incidencia-fotos.repository';

@Module({
  imports: [TypeOrmModule.forFeature([IncidenciaFoto])],
  providers: [IncidenciaFotosRepository],
  exports: [IncidenciaFotosRepository],
})
export class IncidenciaFotosDbModule {}
