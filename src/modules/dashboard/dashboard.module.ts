import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alquiler, Vehiculo, Empresa, Sucursal, User]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
