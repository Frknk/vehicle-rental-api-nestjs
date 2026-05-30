import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/modules/users/entities/user.entity';
import { Role } from 'src/modules/roles/entities/role.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { EmpleadoSucursal } from 'src/modules/sucursales/entities/empleado-sucursal.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PerfilesModule } from '../perfiles/perfiles.module';
import { RolesModule } from '../roles/roles.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Perfil, Empresa, EmpleadoSucursal]),
    PerfilesModule,
    RolesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
