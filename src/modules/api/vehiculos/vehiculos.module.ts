import { Module } from '@nestjs/common';
import { VehiculosDbModule } from 'src/modules/database/vehiculos.db.module';
import { VehiculosService } from './vehiculos.service';
import { VehiculosController } from './vehiculos.controller';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { FleetScopeDbModule } from 'src/modules/database/fleet-scope.db.module';

@Module({
  imports: [VehiculosDbModule, FleetScopeDbModule],
  controllers: [VehiculosController],
  providers: [VehiculosService, AccessScopeService],
  exports: [VehiculosService],
})
export class VehiculosModule {}
