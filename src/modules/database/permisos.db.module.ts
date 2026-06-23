import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Modulo } from 'src/database/entities/modulo.entity';
import { Permiso } from 'src/database/entities/permiso.entity';
import { Role } from 'src/database/entities/role.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { PermisosRepository } from './permisos.repository';
import { FleetScopeService } from './fleet-scope.service';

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
  providers: [PermisosRepository, FleetScopeService],
  exports: [PermisosRepository, FleetScopeService],
})
export class PermisosDbModule {}
