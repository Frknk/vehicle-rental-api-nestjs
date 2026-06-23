import { Module } from '@nestjs/common';
import { DocumentosUsuarioDbModule } from '../../database/documentos-usuario.db.module';
import { DocumentosUsuarioService } from './documentos-usuario.service';
import { DocumentosUsuarioController } from './documentos-usuario.controller';

@Module({
  imports: [DocumentosUsuarioDbModule],
  controllers: [DocumentosUsuarioController],
  providers: [DocumentosUsuarioService],
  exports: [DocumentosUsuarioService],
})
export class DocumentosUsuarioModule {}
