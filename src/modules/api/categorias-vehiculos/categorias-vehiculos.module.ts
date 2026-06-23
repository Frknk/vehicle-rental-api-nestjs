import { Module } from '@nestjs/common';
import { CategoriasVehiculosDbModule } from 'src/modules/database/categorias-vehiculos.db.module';
import { CategoriasVehiculosService } from './categorias-vehiculos.service';
import { CategoriasVehiculosController } from './categorias-vehiculos.controller';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { FleetScopeDbModule } from 'src/modules/database/fleet-scope.db.module';

@Module({
  imports: [CategoriasVehiculosDbModule, FleetScopeDbModule],
  controllers: [CategoriasVehiculosController],
  providers: [CategoriasVehiculosService, AccessScopeService],
  exports: [CategoriasVehiculosService],
})
export class CategoriasVehiculosModule {}
