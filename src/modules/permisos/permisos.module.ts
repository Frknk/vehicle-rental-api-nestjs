import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Modulo } from 'src/database/entities/modulo.entity';
import { Permiso } from 'src/database/entities/permiso.entity';
import { Role } from 'src/database/entities/role.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { PermisosService } from './permisos.service';
import { AccessScopeService } from './access-scope.service';
import { FleetScopeService } from './fleet-scope.service';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([Modulo, Permiso, Role, Sucursal, Vehiculo]),
  ],
  providers: [PermisosService, AccessScopeService, FleetScopeService],
  exports: [PermisosService, AccessScopeService, FleetScopeService],
})
export class PermisosModule {}
