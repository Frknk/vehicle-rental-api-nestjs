import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentoUsuario } from './entities/documento-usuario.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { DocumentosUsuarioService } from './documentos-usuario.service';
import { DocumentosUsuarioController } from './documentos-usuario.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentoUsuario, Perfil])],
  controllers: [DocumentosUsuarioController],
  providers: [DocumentosUsuarioService],
  exports: [DocumentosUsuarioService],
})
export class DocumentosUsuarioModule {}
