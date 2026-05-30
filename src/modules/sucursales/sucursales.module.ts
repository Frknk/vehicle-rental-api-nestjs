import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SucursalesService } from './sucursales.service';
import { SucursalesController } from './sucursales.controller';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { EmpleadoSucursal } from 'src/modules/sucursales/entities/empleado-sucursal.entity';
import { FleetScopeService } from '../permisos/fleet-scope.service';
import { AccessScopeService } from '../permisos/access-scope.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sucursal, Vehiculo, Perfil, EmpleadoSucursal]),
  ],
  controllers: [SucursalesController],
  providers: [SucursalesService, FleetScopeService, AccessScopeService],
  exports: [SucursalesService],
})
export class SucursalesModule {}
