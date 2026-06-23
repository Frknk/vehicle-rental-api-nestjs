import { Module } from '@nestjs/common';
import { EmpresasDbModule } from 'src/modules/database/empresas.db.module';
import { EmpresaService } from './empresas.service';
import { EmpresaController } from './empresas.controller';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';

@Module({
  imports: [EmpresasDbModule],
  controllers: [EmpresaController],
  providers: [EmpresaService, AccessScopeService],
  exports: [EmpresaService],
})
export class EmpresaModule {}
