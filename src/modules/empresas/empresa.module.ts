import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { Vehiculo } from 'src/modules/vehiculos/entities/vehiculo.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { EmpresaService } from './empresa.service';
import { EmpresaController } from './empresa.controller';
import { AccessScopeService } from '../permisos/access-scope.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Empresa, Perfil, Sucursal, Vehiculo, User]),
  ],
  controllers: [EmpresaController],
  providers: [EmpresaService, AccessScopeService],
  exports: [EmpresaService],
})
export class EmpresaModule {}
