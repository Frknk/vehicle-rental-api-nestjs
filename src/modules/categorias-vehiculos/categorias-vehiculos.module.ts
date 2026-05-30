import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriaVehiculo } from 'src/modules/categorias-vehiculos/entities/categoria-vehiculo.entity';
import { CategoriasVehiculosService } from './categorias-vehiculos.service';
import { CategoriasVehiculosController } from './categorias-vehiculos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CategoriaVehiculo])],
  controllers: [CategoriasVehiculosController],
  providers: [CategoriasVehiculosService],
  exports: [CategoriasVehiculosService],
})
export class CategoriasVehiculosModule {}
