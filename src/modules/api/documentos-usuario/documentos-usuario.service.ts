import { Injectable, ForbiddenException } from '@nestjs/common';
import { createWorker } from 'tesseract.js';
import * as path from 'path';
import * as fs from 'fs';
import { DocumentoUsuario } from 'src/database/entities/documento-usuario.entity';
import { DocumentosUsuarioRepository } from 'src/modules/database/documentos-usuario.repository';
import { SubirDocumentoDto } from './dto/subir-documento.dto';
import { ValidarDocumentoDto } from './dto/validar-documento.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';

const MRZ_DNI_REGEX = /[I1l][<S5lL|]PER[<S5lL|\s]*(\d{8})/;

@Injectable()
export class DocumentosUsuarioService {
  constructor(private readonly documentosRepo: DocumentosUsuarioRepository) {}

  async subir(
    dto: SubirDocumentoDto,
    actor: AuthUser,
  ): Promise<DocumentoUsuario> {
    const doc = this.documentosRepo.create({
      usuario_id: actor.id,
      tipo_documento: dto.tipo_documento as any,
      archivo_url: dto.archivo_url,
    });

    const saved = await this.documentosRepo.save(doc);
    this.ejecutarOcr(saved.id).catch(() => {
      console.error(`Error en OCR para documento ${saved.id}`);
    });
    return saved;
  }

  async ejecutarOcr(documentoId: string): Promise<void> {
    const doc = await this.documentosRepo.findOrFail(documentoId);

    const imageInput = await this.resolveImageInput(doc.archivo_url ?? '');

    if (!imageInput) {
      doc.estado_validacion = 'RECHAZADO';
      doc.observaciones = 'No se pudo acceder al archivo de imagen';
      await this.documentosRepo.save(doc);
      return;
    }

    try {
      const worker = await createWorker('spa');
      const {
        data: { text },
      } = await worker.recognize(imageInput);
      await worker.terminate();

      doc.texto_extraido = text;

      const mrzDni = text.match(MRZ_DNI_REGEX);
      if (mrzDni) {
        doc.dni_extraido = mrzDni[1];
      }

      await this.validarDocumento(doc);
      await this.documentosRepo.save(doc);
    } catch {
      doc.estado_validacion = 'RECHAZADO';
      doc.observaciones = 'Error al procesar OCR en la imagen';
      await this.documentosRepo.save(doc);
    }
  }

  private async validarDocumento(doc: DocumentoUsuario): Promise<void> {
    if (
      doc.tipo_documento === 'DNI' ||
      doc.tipo_documento === 'DNI_FRONTAL' ||
      doc.tipo_documento === 'DNI_REVERSO'
    ) {
      if (doc.dni_extraido) {
        doc.estado_validacion = 'APROBADO';
      } else {
        doc.estado_validacion = 'RECHAZADO';
        doc.observaciones = 'No se pudo extraer un DNI válido de la imagen';
      }
      return;
    }

    if (!doc.dni_extraido) {
      doc.estado_validacion = 'RECHAZADO';
      doc.observaciones = 'No se pudo extraer un DNI válido de la imagen';
      return;
    }

    const perfil = await this.documentosRepo.findPerfilByUsuario(
      doc.usuario_id,
    );

    if (!perfil?.dni) {
      doc.estado_validacion = 'RECHAZADO';
      doc.observaciones = 'El perfil no tiene un DNI registrado';
      return;
    }

    if (doc.dni_extraido !== perfil.dni) {
      doc.estado_validacion = 'RECHAZADO';
      doc.observaciones = `El DNI extraído (${doc.dni_extraido}) no coincide con el registrado (${perfil.dni})`;
      return;
    }

    doc.estado_validacion = 'APROBADO';
  }

  async listar(actor: AuthUser): Promise<DocumentoUsuario[]> {
    return this.documentosRepo.listarByUsuario(actor.id);
  }

  async obtener(id: string, actor: AuthUser): Promise<DocumentoUsuario> {
    const doc = await this.documentosRepo.findOrFail(id);
    if (doc.usuario_id !== actor.id) {
      throw new ForbiddenException('No tienes permiso para ver este documento');
    }
    return doc;
  }

  async validarManual(
    id: string,
    dto: ValidarDocumentoDto,
  ): Promise<DocumentoUsuario> {
    const doc = await this.documentosRepo.findOrFail(id);

    doc.estado_validacion = dto.estado_validacion as any;
    doc.observaciones = dto.observaciones ?? null;

    const saved = await this.documentosRepo.save(doc);

    return saved;
  }

  private async resolveImageInput(
    url: string,
  ): Promise<string | Buffer | null> {
    if (url.startsWith('data:')) {
      const base64Data = url.split(',')[1];
      if (!base64Data) return null;
      return Buffer.from(base64Data, 'base64');
    }
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (path.isAbsolute(url) && fs.existsSync(url)) return url;
    const resolved = path.resolve(process.cwd(), url);
    if (fs.existsSync(resolved)) return resolved;
    return null;
  }
}
