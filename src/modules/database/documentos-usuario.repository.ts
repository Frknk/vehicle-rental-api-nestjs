import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentoUsuario } from 'src/database/entities/documento-usuario.entity';
import { Perfil } from 'src/database/entities/perfil.entity';

@Injectable()
export class DocumentosUsuarioRepository {
  constructor(
    @InjectRepository(DocumentoUsuario)
    private readonly docsRepo: Repository<DocumentoUsuario>,
    @InjectRepository(Perfil)
    private readonly perfilesRepo: Repository<Perfil>,
  ) {}

  async findById(id: string): Promise<DocumentoUsuario | null> {
    return this.docsRepo.findOne({ where: { id } });
  }

  async findOrFail(id: string): Promise<DocumentoUsuario> {
    const entity = await this.findById(id);
    if (!entity) throw new NotFoundException('Documento no encontrado');
    return entity;
  }

  async listarByUsuario(usuarioId: string): Promise<DocumentoUsuario[]> {
    return this.docsRepo.find({
      where: { usuario_id: usuarioId },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async findPerfilByUsuario(usuarioId: string): Promise<Perfil | null> {
    return this.perfilesRepo.findOne({ where: { usuario_id: usuarioId } });
  }

  async save(entity: DocumentoUsuario): Promise<DocumentoUsuario> {
    return this.docsRepo.save(entity);
  }

  create(dto: Partial<DocumentoUsuario>): DocumentoUsuario {
    return this.docsRepo.create(dto);
  }
}
