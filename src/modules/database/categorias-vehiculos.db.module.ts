import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriaVehiculo } from 'src/database/entities/categoria-vehiculo.entity';
import { CategoriasVehiculosRepository } from './categorias-vehiculos.repository';

@Module({
  imports: [TypeOrmModule.forFeature([CategoriaVehiculo])],
  providers: [CategoriasVehiculosRepository],
  exports: [CategoriasVehiculosRepository],
})
export class CategoriasVehiculosDbModule {}
