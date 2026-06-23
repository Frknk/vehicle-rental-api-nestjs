import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { SucursalesRepository } from './sucursales.repository';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sucursal,
      Vehiculo,
      Perfil,
      EmpleadoSucursal,
      Empresa,
    ]),
  ],
  providers: [SucursalesRepository, FleetScopeService, AccessScopeService],
  exports: [SucursalesRepository],
})
export class SucursalesDbModule {}
