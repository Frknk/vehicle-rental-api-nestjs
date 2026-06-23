import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { User } from 'src/database/entities/user.entity';
import { EmpresasRepository } from './empresas.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Empresa, Perfil, Sucursal, Vehiculo, User]),
  ],
  providers: [EmpresasRepository],
  exports: [EmpresasRepository],
})
export class EmpresasDbModule {}
