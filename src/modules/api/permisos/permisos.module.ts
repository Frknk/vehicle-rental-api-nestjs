import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermisosDbModule } from 'src/modules/database/permisos.db.module';
import { Permiso } from 'src/database/entities/permiso.entity';
import { Role } from 'src/database/entities/role.entity';
import { PermisosService } from './permisos.service';
import { PermisosController } from './permisos.controller';
import { AccessScopeService } from './access-scope.service';

@Global()
@Module({
  imports: [PermisosDbModule, TypeOrmModule.forFeature([Permiso, Role])],
  controllers: [PermisosController],
  providers: [PermisosService, AccessScopeService],
  exports: [PermisosService, AccessScopeService],
})
export class PermisosModule {}
