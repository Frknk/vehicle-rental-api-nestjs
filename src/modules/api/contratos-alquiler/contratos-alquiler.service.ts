import { Injectable } from '@nestjs/common';
import { ContratosAlquilerRepository } from 'src/modules/database/contratos-alquiler.repository';
import { ContratoAlquiler } from 'src/database/entities/contrato-alquiler.entity';
import { CreateContratoAlquilerDto } from './dto/create-contrato-alquiler.dto';
import { UpdateContratoAlquilerDto } from './dto/update-contrato-alquiler.dto';

@Injectable()
export class ContratosAlquilerService {
  constructor(private readonly repo: ContratosAlquilerRepository) {}

  async create(dto: CreateContratoAlquilerDto): Promise<ContratoAlquiler> {
    const entity = this.repo.create({
      alquiler_id: dto.alquiler_id,
      nombre_archivo: dto.nombre_archivo ?? null,
      mime_type: dto.mime_type ?? null,
      url_archivo: dto.url_archivo ?? null,
      acepta_terminos: dto.acepta_terminos ?? false,
      acepta_politica_danos: dto.acepta_politica_danos ?? false,
      acepta_contrato: dto.acepta_contrato ?? false,
    });
    return this.repo.save(entity);
  }

  async findAll(query?: { page?: number; limit?: number }) {
    return this.repo.findAll(query);
  }

  async findOne(id: string): Promise<ContratoAlquiler> {
    return this.repo.findOneOrFail(id);
  }

  async update(
    id: string,
    dto: UpdateContratoAlquilerDto,
  ): Promise<ContratoAlquiler> {
    const entity = await this.repo.findOneOrFail(id);
    Object.assign(entity, dto);
    return this.repo.save(entity);
  }

  async remove(id: string) {
    const entity = await this.repo.findOneOrFail(id);
    await this.repo.remove(entity);
    return { message: 'Contrato de alquiler eliminado' };
  }
}
