import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { UsersRepository } from './users.repository';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Empresa, EmpleadoSucursal])],
  providers: [UsersRepository],
  exports: [UsersRepository],
})
export class UsersDbModule {}
