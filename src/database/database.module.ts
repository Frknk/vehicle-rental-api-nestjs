import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { Empresa } from './entities/empresa.entity';
import { Perfil } from './entities/perfil.entity';
import { Modulo } from './entities/modulo.entity';
import { Permiso } from './entities/permiso.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Empresa, Perfil, Modulo, Permiso]),
  ],
  exports: [
    TypeOrmModule,
  ],
})
export class DatabaseModule {}
