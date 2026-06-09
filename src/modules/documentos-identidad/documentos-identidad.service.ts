import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { createWorker } from 'tesseract.js';
import * as path from 'path';
import * as fs from 'fs';
import { DocumentoIdentidad } from './entities/documento-identidad.entity';
import { SubirDocumentoDto } from './dto/subir-documento.dto';
import { ValidarDocumentoDto } from './dto/validar-documento.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';

const MRZ_DNI_REGEX = /[I1l][<S5lL\|]PER[<S5lL\|\s]*(\d{8})/;

@Injectable()
export class DocumentosIdentidadService {
  constructor(
    @InjectRepository(DocumentoIdentidad)
    private readonly docsRepository: Repository<DocumentoIdentidad>,
    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async subir(
    dto: SubirDocumentoDto,
    actor: AuthUser,
  ): Promise<DocumentoIdentidad> {
    const doc = this.docsRepository.create({
      usuario_id: actor.id,
      tipo_documento: dto.tipo_documento as any,
      archivo_url: dto.archivo_url,
    });

    const saved = await this.docsRepository.save(doc);
    await this.ejecutarOcr(saved.id, actor);
    return this.docsRepository.findOneOrFail({ where: { id: saved.id } });
  }

  async ejecutarOcr(documentoId: string, actor: AuthUser): Promise<void> {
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

      if (doc.estado_validacion === 'APROBADO') {
        await this.verificarValidacionCompleta(doc.usuario_id);
      }
    } catch {
      doc.estado_validacion = 'OBSERVADO';
      doc.observaciones = 'Error al procesar OCR en la imagen';
      await this.docsRepository.save(doc);
    }
  }

  private async validarDocumento(
    doc: DocumentoIdentidad,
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
    await this.validarLicencia(doc);
  }

  private async validarLicencia(doc: DocumentoIdentidad): Promise<void> {
    try {
      const apiKey = this.configService.get<string>('API_KEY_C2');
      const url = `https://api2.consultadatos.com/api/dni/${doc.dni_extraido}`;
      const response = await firstValueFrom(
        this.httpService.get(url, {
          headers: { Authorization: `Bearer ${apiKey}` },
        }),
      );

      const body = response.data;
      doc.tiene_licencia =
        typeof body === 'boolean' ? body : body?.tiene_licencia === true;
      doc.licencia_validada = true;
    } catch {
      doc.tiene_licencia = false;
      doc.licencia_validada = false;
    }
  }

  async obtenerDocumentos(actor: AuthUser): Promise<DocumentoIdentidad[]> {
    return this.docsRepository.find({
      where: { usuario_id: actor.id },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async obtenerDocumento(
    id: string,
    actor: AuthUser,
  ): Promise<DocumentoIdentidad> {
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
  ): Promise<DocumentoIdentidad> {
    const doc = await this.docsRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    doc.estado_validacion = dto.estado_validacion as any;
    doc.observaciones = dto.observaciones ?? null;

    if (dto.estado_validacion === 'APROBADO') {
      await this.perfilesRepository.update(
        { usuario_id: doc.usuario_id },
        {
          dni_validado: true,
          perfil_validado: true,
          puede_alquilar: true,
        },
      );
    }

    return this.docsRepository.save(doc);
  }

  async obtenerEstadoValidacion(actor: AuthUser): Promise<{
    dni_validado: boolean;
    perfil_validado: boolean;
    puede_alquilar: boolean;
    documentos: DocumentoIdentidad[];
  }> {
    const perfil = await this.perfilesRepository.findOne({
      where: { usuario_id: actor.id },
    });
    const docs = await this.docsRepository.find({
      where: { usuario_id: actor.id },
      order: { fecha_creacion: 'DESC' },
    });

    return {
      dni_validado: perfil?.dni_validado ?? false,
      perfil_validado: perfil?.perfil_validado ?? false,
      puede_alquilar: perfil?.puede_alquilar ?? false,
      documentos: docs,
    };
  }

  private async verificarValidacionCompleta(usuarioId: string): Promise<void> {
    const docs = await this.docsRepository.find({
      where: { usuario_id: usuarioId },
    });

    const frontalAprobado = docs.some(
      (d) =>
        d.tipo_documento === 'DNI_FRONTAL' &&
        d.estado_validacion === 'APROBADO',
    );
    const reversoAprobado = docs.some(
      (d) =>
        d.tipo_documento === 'DNI_REVERSO' &&
        d.estado_validacion === 'APROBADO',
    );

    const tieneLicencia = docs.some(
      (d) => d.tipo_documento === 'DNI_FRONTAL' && d.tiene_licencia === true,
    );

    if (frontalAprobado && reversoAprobado && tieneLicencia) {
      await this.perfilesRepository.update(
        { usuario_id: usuarioId },
        {
          dni_validado: true,
          perfil_validado: true,
          puede_alquilar: true,
        },
      );
    }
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
