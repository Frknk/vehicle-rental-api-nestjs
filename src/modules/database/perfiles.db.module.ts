import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Perfil } from 'src/database/entities/perfil.entity';
import { User } from 'src/database/entities/user.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { PerfilesRepository } from './perfiles.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Perfil, User, Empresa, Sucursal])],
  providers: [PerfilesRepository],
  exports: [PerfilesRepository],
})
export class PerfilesDbModule {}
