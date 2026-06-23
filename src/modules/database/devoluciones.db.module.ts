import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Devolucion } from 'src/database/entities/devolucion.entity';
import { DevolucionFoto } from 'src/database/entities/devolucion-foto.entity';
import { DevolucionesRepository } from './devoluciones.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Devolucion, DevolucionFoto])],
  providers: [DevolucionesRepository],
  exports: [DevolucionesRepository],
})
export class DevolucionesDbModule {}
