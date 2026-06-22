import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inspeccion } from './entities/inspeccion.entity';
import { InspeccionAccesorio } from './entities/inspeccion-accesorio.entity';
import { InspeccionFoto } from './entities/inspeccion-foto.entity';
import { CreateInspeccionDto } from './dto/create-inspeccion.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Injectable()
export class InspeccionesService {
  constructor(
    @InjectRepository(Inspeccion)
    private readonly repo: Repository<Inspeccion>,
  ) {}

  async create(dto: CreateInspeccionDto, actor: AuthUser): Promise<Inspeccion> {
    const accesorios: InspeccionAccesorio[] | undefined = dto.accesorios?.map(
      (a) => {
        const acc = new InspeccionAccesorio();
        acc.nombre_accesorio = a.nombre_accesorio;
        acc.presente = a.presente ?? true;
        acc.observacion = a.observacion ?? null;
        return acc;
      },
    );

    const fotos: InspeccionFoto[] | undefined = dto.fotos?.map((f) => {
      const foto = new InspeccionFoto();
      foto.tipo_foto = f.tipo_foto;
      foto.url = f.url;
      return foto;
    });

    const entity = this.repo.create({
      alquiler: { id: dto.alquiler_id },
      inspector: { id: actor.id },
      tipo_inspeccion: dto.tipo_inspeccion,
      kilometraje: dto.kilometraje,
      nivel_combustible: dto.nivel_combustible,
      estado_carroceria: dto.estado_carroceria ?? 'SIN DAÑOS',
      estado_interior: dto.estado_interior ?? 'LIMPIO Y EN ORDEN',
      observaciones: dto.observaciones ?? null,
      accesorios,
      fotos,
    });
    return this.repo.save(entity);
  }

  async findByAlquiler(alquilerId: string): Promise<Inspeccion[]> {
    return this.repo.find({
      where: { alquiler_id: alquilerId },
      relations: { inspector: true, accesorios: true, fotos: true },
      order: { fecha_inspeccion: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Inspeccion> {
    const ins = await this.repo.findOne({
      where: { id },
      relations: { accesorios: true, fotos: true },
    });
    if (!ins) throw new NotFoundException('Inspección no encontrada');
    return ins;
  }
}
