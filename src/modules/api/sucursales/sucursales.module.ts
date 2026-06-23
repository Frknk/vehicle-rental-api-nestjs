import { Module } from '@nestjs/common';
import { SucursalesDbModule } from 'src/modules/database/sucursales.db.module';
import { SucursalesService } from './sucursales.service';
import { SucursalesController } from './sucursales.controller';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { FleetScopeDbModule } from 'src/modules/database/fleet-scope.db.module';

@Module({
  imports: [SucursalesDbModule, FleetScopeDbModule],
  controllers: [SucursalesController],
  providers: [SucursalesService, AccessScopeService],
  exports: [SucursalesService],
})
export class SucursalesModule {}
