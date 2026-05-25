import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Role } from './entities/role.entity';
import { Empresa } from './entities/empresa.entity';
import { Perfil } from './entities/perfil.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Empresa, Perfil]),
  ],
  exports: [
    TypeOrmModule,
  ],
})
export class DatabaseModule {}
