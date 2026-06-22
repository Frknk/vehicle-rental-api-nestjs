import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PenalidadAlquiler } from './entities/penalidad-alquiler.entity';
import { ConfiguracionPenalidad } from './entities/configuracion-penalidad.entity';
import { CreatePenalidadDto } from './dto/create-penalidad.dto';
import { CreateConfiguracionPenalidadDto } from './dto/create-configuracion-penalidad.dto';

@Injectable()
export class PenalidadesService {
  constructor(
    @InjectRepository(PenalidadAlquiler)
    private readonly penalidadRepo: Repository<PenalidadAlquiler>,
    @InjectRepository(ConfiguracionPenalidad)
    private readonly configRepo: Repository<ConfiguracionPenalidad>,
  ) {}

  async create(dto: CreatePenalidadDto): Promise<PenalidadAlquiler> {
    const entity = new PenalidadAlquiler();
    entity.alquiler_id = dto.alquiler_id;
    entity.tipo_penalidad = dto.tipo_penalidad;
    entity.concepto = dto.concepto;
    entity.monto = dto.monto;
    entity.estado = dto.estado ?? 'PENDIENTE';
    return this.penalidadRepo.save(entity);
  }

  async findByAlquiler(alquilerId: string): Promise<PenalidadAlquiler[]> {
    return this.penalidadRepo.find({
      where: { alquiler_id: alquilerId },
      order: { fecha_creacion: 'ASC' },
    });
  }

  async marcarPagadas(alquilerId: string): Promise<void> {
    await this.penalidadRepo.update(
      { alquiler_id: alquilerId, estado: 'PENDIENTE' },
      { estado: 'PAGADO' },
    );
  }

  async condonar(id: string): Promise<PenalidadAlquiler> {
    const penalidad = await this.penalidadRepo.findOne({ where: { id } });
    if (!penalidad) throw new NotFoundException('Penalidad no encontrada');
    penalidad.estado = 'CONDONADO';
    return this.penalidadRepo.save(penalidad);
  }

  async getPenalidadesPendientes(
    alquilerId: string,
  ): Promise<PenalidadAlquiler[]> {
    return this.penalidadRepo.find({
      where: { alquiler_id: alquilerId, estado: 'PENDIENTE' },
    });
  }

  async getConfiguraciones(): Promise<ConfiguracionPenalidad[]> {
    return this.configRepo.find({ where: { activo: true } });
  }

  async crearConfiguracion(
    dto: CreateConfiguracionPenalidadDto,
  ): Promise<ConfiguracionPenalidad> {
    const entity = this.configRepo.create(dto);
    return this.configRepo.save(entity);
  }

  async actualizarConfiguracion(
    id: string,
    dto: Partial<CreateConfiguracionPenalidadDto>,
  ): Promise<ConfiguracionPenalidad> {
    const config = await this.configRepo.findOne({ where: { id } });
    if (!config) throw new NotFoundException('Configuración no encontrada');
    Object.assign(config, dto);
    return this.configRepo.save(config);
  }

  async eliminarConfiguracion(id: string): Promise<void> {
    await this.configRepo.delete(id);
  }

  async seedDefaults(): Promise<void> {
    const count = await this.configRepo.count();
    if (count > 0) return;

    const defaults: CreateConfiguracionPenalidadDto[] = [
      {
        tipo_penalidad: 'COMBUSTIBLE',
        concepto: 'Falta de combustible (cada 25%)',
        monto: 40,
        unidad_medida: 'PORCENTAJE',
      },
      {
        tipo_penalidad: 'ACCESORIO_FALTANTE',
        concepto: 'Llanta de repuesto faltante',
        monto: 250,
        unidad_medida: 'UNIDAD',
      },
      {
        tipo_penalidad: 'ACCESORIO_FALTANTE',
        concepto: 'Gata/herramientas faltante',
        monto: 80,
        unidad_medida: 'UNIDAD',
      },
      {
        tipo_penalidad: 'ACCESORIO_FALTANTE',
        concepto: 'Triángulo de seguridad faltante',
        monto: 60,
        unidad_medida: 'UNIDAD',
      },
      {
        tipo_penalidad: 'KM_EXCEDENTE',
        concepto: 'Exceso por km adicional',
        monto: 2,
        unidad_medida: 'KM',
      },
    ];

    for (const dto of defaults) {
      await this.configRepo.save(this.configRepo.create(dto));
    }
  }
}
