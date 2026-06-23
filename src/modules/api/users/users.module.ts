import { Module } from '@nestjs/common';
import { UsersDbModule } from 'src/modules/database/users.db.module';
import { RolesDbModule } from 'src/modules/database/roles.db.module';
import { PerfilesDbModule } from 'src/modules/database/perfiles.db.module';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PerfilesModule } from 'src/modules/api/perfiles/perfiles.module';
import { RolesModule } from 'src/modules/api/roles/roles.module';
import { FleetScopeDbModule } from 'src/modules/database/fleet-scope.db.module';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';

@Module({
  imports: [
    UsersDbModule,
    RolesDbModule,
    PerfilesDbModule,
    PerfilesModule,
    RolesModule,
    FleetScopeDbModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, AccessScopeService],
  exports: [UsersService],
})
export class UsersModule {}
