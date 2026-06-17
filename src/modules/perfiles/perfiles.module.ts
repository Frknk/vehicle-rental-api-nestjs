import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { Sucursal } from 'src/modules/sucursales/entities/sucursal.entity';
import { DocumentosUsuarioModule } from 'src/modules/documentos-usuario/documentos-usuario.module';
import { PerfilesService } from './perfiles.service';
import { PerfilesController } from './perfiles.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Perfil, User, Empresa, Sucursal]),
    DocumentosUsuarioModule,
  ],
  controllers: [PerfilesController],
  providers: [PerfilesService],
  exports: [PerfilesService],
})
export class PerfilesModule {}
