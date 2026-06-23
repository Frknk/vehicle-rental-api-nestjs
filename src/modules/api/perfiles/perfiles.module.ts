import { Module } from '@nestjs/common';
import { PerfilesDbModule } from 'src/modules/database/perfiles.db.module';
import { DocumentosUsuarioModule } from 'src/modules/api/documentos-usuario/documentos-usuario.module';
import { PerfilesService } from './perfiles.service';
import { PerfilesController } from './perfiles.controller';

@Module({
  imports: [PerfilesDbModule, DocumentosUsuarioModule],
  controllers: [PerfilesController],
  providers: [PerfilesService],
  exports: [PerfilesService],
})
export class PerfilesModule {}
