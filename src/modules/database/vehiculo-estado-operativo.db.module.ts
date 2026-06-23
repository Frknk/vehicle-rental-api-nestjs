import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehiculoEstadoOperativo } from 'src/database/entities/vehiculo-estado-operativo.entity';
import { VehiculoEstadoOperativoRepository } from './vehiculo-estado-operativo.repository';

@Module({
  imports: [TypeOrmModule.forFeature([VehiculoEstadoOperativo])],
  providers: [VehiculoEstadoOperativoRepository],
  exports: [VehiculoEstadoOperativoRepository],
})
export class VehiculoEstadoOperativoDbModule {}
