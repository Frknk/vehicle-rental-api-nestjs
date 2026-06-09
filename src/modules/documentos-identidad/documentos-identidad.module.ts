import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentoIdentidad } from './entities/documento-identidad.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { DocumentosIdentidadService } from './documentos-identidad.service';
import { DocumentosIdentidadController } from './documentos-identidad.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentoIdentidad, Perfil]), HttpModule],
  controllers: [DocumentosIdentidadController],
  providers: [DocumentosIdentidadService],
  exports: [DocumentosIdentidadService],
})
export class DocumentosIdentidadModule {}
