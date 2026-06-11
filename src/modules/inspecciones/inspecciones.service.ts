import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inspeccion } from './entities/inspeccion.entity';
import { CreateInspeccionDto } from './dto/create-inspeccion.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Injectable()
export class InspeccionesService {
  constructor(
    @InjectRepository(Inspeccion)
    private readonly repo: Repository<Inspeccion>,
  ) {}

  async create(dto: CreateInspeccionDto, actor: AuthUser): Promise<Inspeccion> {
    const entity = this.repo.create({
      alquiler: { id: dto.alquiler_id },
      inspector: { id: actor.id },
      tipo_inspeccion: dto.tipo_inspeccion,
      kilometraje: dto.kilometraje,
      nivel_combustible: dto.nivel_combustible,
      tiene_llanta_repuesto: dto.tiene_llanta_repuesto ?? true,
      tiene_gata_herramientas: dto.tiene_gata_herramientas ?? true,
      tiene_triangulo_seguridad: dto.tiene_triangulo_seguridad ?? true,
      estado_carroceria: dto.estado_carroceria ?? 'SIN DAÑOS',
      estado_interior: dto.estado_interior ?? 'LIMPIO Y EN ORDEN',
      observaciones: dto.observaciones ?? null,
      fotos_json_urls: dto.fotos_json_urls ?? null,
    });
    return this.repo.save(entity);
  }

  async findByAlquiler(alquilerId: string): Promise<Inspeccion[]> {
    return this.repo.find({
      where: { alquiler_id: alquilerId },
      relations: { inspector: true },
      order: { fecha_inspeccion: 'ASC' },
    });
  }
}
