import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import {
  Alquiler,
  AlquilerEstado,
} from 'src/database/entities/alquiler.entity';
import { HistorialEstadoAlquiler } from 'src/database/entities/historial-estado-alquiler.entity';
import { Reserva } from 'src/database/entities/reserva.entity';
import { AlquileresQueryDto } from 'src/modules/api/alquileres/dto/alquileres-query.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';

@Injectable()
export class AlquileresRepository {
  constructor(
    @InjectRepository(Alquiler)
    private readonly alquilerRepo: Repository<Alquiler>,
    @InjectRepository(HistorialEstadoAlquiler)
    private readonly historialRepo: Repository<HistorialEstadoAlquiler>,
    @InjectRepository(Reserva)
    private readonly reservaRepo: Repository<Reserva>,
  ) {}

  private baseRelations() {
    return {
      reserva: {
        cliente: true,
        vehiculo: { categoria: true },
        sucursal_recojo: true,
        sucursal_devolucion: true,
        servicios: { servicio: true },
        conductores: true,
        pagos: true,
      },
    };
  }

  async findById(id: string): Promise<Alquiler | null> {
    return this.alquilerRepo.findOne({
      where: { id },
      relations: this.baseRelations(),
    });
  }

  async findAllWithFilters(
    query: AlquileresQueryDto,
    actor: AuthUser,
  ): Promise<{ data: Alquiler[]; total: number; page: number; limit: number }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.alquilerRepo
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.reserva', 'reserva')
      .leftJoinAndSelect('reserva.cliente', 'cliente')
      .leftJoinAndSelect('reserva.vehiculo', 'vehiculo')
      .leftJoinAndSelect('reserva.sucursal_recojo', 'sucursal_recojo')
      .leftJoinAndSelect('reserva.sucursal_devolucion', 'sucursal_devolucion')
      .orderBy('a.fecha_creacion', 'DESC');

    if (actor.role === RolesEnum.CLIENTE) {
      qb.andWhere('reserva.cliente_id = :clienteId', { clienteId: actor.id });
    }

    if (query?.estado) {
      qb.andWhere('a.estado = :estado', { estado: query.estado });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async save(entity: Alquiler): Promise<Alquiler> {
    return this.alquilerRepo.save(entity);
  }

  create(entityLike: Partial<Alquiler>): Alquiler {
    return this.alquilerRepo.create(entityLike);
  }

  async remove(entity: Alquiler): Promise<Alquiler> {
    return this.alquilerRepo.remove(entity);
  }

  async findReservaById(id: string): Promise<Reserva | null> {
    return this.reservaRepo.findOne({
      where: { id },
      relations: { vehiculo: true },
    });
  }

  async saveHistorial(
    historial: HistorialEstadoAlquiler,
  ): Promise<HistorialEstadoAlquiler> {
    return this.historialRepo.save(historial);
  }

  createHistorial(
    entityLike: Partial<HistorialEstadoAlquiler>,
  ): HistorialEstadoAlquiler {
    return this.historialRepo.create(entityLike);
  }
}
