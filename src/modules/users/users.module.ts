import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PerfilesModule } from '../perfiles/perfiles.module';
import { RolesModule } from '../roles/roles.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Perfil, Empresa]),
    PerfilesModule,
    RolesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}