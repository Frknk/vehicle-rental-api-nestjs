import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentoUsuario } from 'src/database/entities/documento-usuario.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { DocumentosUsuarioRepository } from './documentos-usuario.repository';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentoUsuario, Perfil])],
  providers: [DocumentosUsuarioRepository],
  exports: [DocumentosUsuarioRepository],
})
export class DocumentosUsuarioDbModule {}
