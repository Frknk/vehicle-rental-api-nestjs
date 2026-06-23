import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alquiler } from 'src/database/entities/alquiler.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { User } from 'src/database/entities/user.entity';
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
