import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Modulo } from 'src/database/entities/modulo.entity';
import { Permiso } from 'src/database/entities/permiso.entity';
import { Role } from 'src/database/entities/role.entity';
import { PermisosService } from './permisos.service';
import { AccessScopeService } from './access-scope.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Modulo, Permiso, Role])],
  providers: [PermisosService, AccessScopeService],
  exports: [PermisosService, AccessScopeService],
})
export class PermisosModule {}
