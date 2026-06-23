import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehiculoFotoCatalogo } from 'src/database/entities/vehiculo-foto-catalogo.entity';
import { VehiculoFotosCatalogoRepository } from './vehiculo-fotos-catalogo.repository';

@Module({
  imports: [TypeOrmModule.forFeature([VehiculoFotoCatalogo])],
  providers: [VehiculoFotosCatalogoRepository],
  exports: [VehiculoFotosCatalogoRepository],
})
export class VehiculoFotosCatalogoDbModule {}
