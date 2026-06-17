import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createWorker } from 'tesseract.js';
import * as path from 'path';
import * as fs from 'fs';
import { DocumentoUsuario } from './entities/documento-usuario.entity';
import { SubirDocumentoDto } from './dto/subir-documento.dto';
import { ValidarDocumentoDto } from './dto/validar-documento.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';

const MRZ_DNI_REGEX = /[I1l][<S5lL\|]PER[<S5lL\|\s]*(\d{8})/;

@Injectable()
export class DocumentosUsuarioService {
  constructor(
    @InjectRepository(DocumentoUsuario)
    private readonly docsRepository: Repository<DocumentoUsuario>,
    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,
  ) {}

  async subir(
    dto: SubirDocumentoDto,
    actor: AuthUser,
  ): Promise<DocumentoUsuario> {
    const doc = this.docsRepository.create({
      usuario_id: actor.id,
      tipo_documento: dto.tipo_documento as any,
      archivo_url: dto.archivo_url,
    });

    const saved = await this.docsRepository.save(doc);
    this.ejecutarOcr(saved.id).catch(() => {
      console.error(`Error en OCR para documento ${saved.id}`);
    });
    return saved;
  }

  async ejecutarOcr(documentoId: string): Promise<void> {
    const doc = await this.docsRepository.findOne({
      where: { id: documentoId },
    });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    const imageInput = await this.resolveImageInput(doc.archivo_url);

    if (!imageInput) {
      doc.estado_validacion = 'OBSERVADO';
      doc.observaciones = 'No se pudo acceder al archivo de imagen';
      await this.docsRepository.save(doc);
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

      await this.validarDocumento(doc, text);
      await this.docsRepository.save(doc);
    } catch {
      doc.estado_validacion = 'OBSERVADO';
      doc.observaciones = 'Error al procesar OCR en la imagen';
      await this.docsRepository.save(doc);
    }
  }

  private async validarDocumento(
    doc: DocumentoUsuario,
    text: string,
  ): Promise<void> {
    if (doc.tipo_documento === 'DNI_REVERSO') {
      const tieneUbicacion = /\b(Departamento|Provincia|Distrito)\b/i.test(
        text,
      );
      if (tieneUbicacion) {
        doc.estado_validacion = 'APROBADO';
      } else {
        doc.estado_validacion = 'RECHAZADO';
        doc.observaciones =
          'No se encontraron campos Departamento, Provincia o Distrito';
      }
      return;
    }

    if (!doc.dni_extraido) {
      doc.estado_validacion = 'RECHAZADO';
      doc.observaciones = 'No se pudo extraer un DNI válido de la imagen';
      return;
    }

    const perfil = await this.perfilesRepository.findOne({
      where: { usuario_id: doc.usuario_id },
    });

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
    return this.docsRepository.find({
      where: { usuario_id: actor.id },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async obtener(id: string, actor: AuthUser): Promise<DocumentoUsuario> {
    const doc = await this.docsRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Documento no encontrado');
    if (doc.usuario_id !== actor.id) {
      throw new ForbiddenException('No tienes permiso para ver este documento');
    }
    return doc;
  }

  async validarManual(
    id: string,
    dto: ValidarDocumentoDto,
  ): Promise<DocumentoUsuario> {
    const doc = await this.docsRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    doc.estado_validacion = dto.estado_validacion as any;
    doc.observaciones = dto.observaciones ?? null;

    const saved = await this.docsRepository.save(doc);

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
