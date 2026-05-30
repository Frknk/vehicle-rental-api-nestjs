import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Modulo } from 'src/modules/permisos/entities/modulo.entity';
import { Permiso } from 'src/modules/permisos/entities/permiso.entity';
import { Role } from 'src/modules/roles/entities/role.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { EmpleadoSucursal } from 'src/modules/sucursales/entities/empleado-sucursal.entity';
import { PermisosService } from './permisos.service';
import { AccessScopeService } from './access-scope.service';
import { FleetScopeService } from './fleet-scope.service';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Modulo,
      Permiso,
      Role,
      Sucursal,
      Vehiculo,
      EmpleadoSucursal,
    ]),
  ],
  providers: [PermisosService, AccessScopeService, FleetScopeService],
  exports: [PermisosService, AccessScopeService, FleetScopeService],
})
export class PermisosModule {}
