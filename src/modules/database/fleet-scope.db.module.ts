import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { FleetScopeService } from './fleet-scope.service';

@Module({
  imports: [TypeOrmModule.forFeature([Sucursal, Vehiculo, EmpleadoSucursal])],
  providers: [FleetScopeService],
  exports: [FleetScopeService],
})
export class FleetScopeDbModule {}
