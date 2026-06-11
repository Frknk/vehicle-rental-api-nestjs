import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { CategoriaVehiculo } from 'src/modules/categorias-vehiculos/entities/categoria-vehiculo.entity';
import { VehiculosService } from './vehiculos.service';
import { VehiculosController } from './vehiculos.controller';
import { SoatModule } from 'src/modules/soat/soat.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Vehiculo, CategoriaVehiculo]),
    SoatModule,
  ],
  controllers: [VehiculosController],
  providers: [VehiculosService],
  exports: [VehiculosService],
})
export class VehiculosModule {}
