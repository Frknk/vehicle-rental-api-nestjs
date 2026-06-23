import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { CategoriaVehiculo } from 'src/database/entities/categoria-vehiculo.entity';
import { VehiculosRepository } from './vehiculos.repository';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Vehiculo,
      CategoriaVehiculo,
      Sucursal,
      EmpleadoSucursal,
    ]),
  ],
  providers: [VehiculosRepository, FleetScopeService, AccessScopeService],
  exports: [VehiculosRepository],
})
export class VehiculosDbModule {}
