import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Reserva, ReservaEstado } from 'src/database/entities/reserva.entity';
import { ReservaServicio } from 'src/database/entities/reserva-servicio.entity';
import { ReservaConductor } from 'src/database/entities/reserva-conductor.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { User } from 'src/database/entities/user.entity';
import { ServicioAdicional } from 'src/database/entities/servicio-adicional.entity';
import { ClienteBloqueado } from 'src/database/entities/cliente-bloqueado.entity';
import { DocumentoUsuario } from 'src/database/entities/documento-usuario.entity';
import { Pago } from 'src/database/entities/pago.entity';
import {
  Alquiler,
  AlquilerEstado,
} from 'src/database/entities/alquiler.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { ReservasQueryDto } from 'src/modules/api/reservas/dto/reservas-query.dto';

@Injectable()
export class ReservasRepository {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepo: Repository<Reserva>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepo: Repository<Vehiculo>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(ServicioAdicional)
    private readonly servicioRepo: Repository<ServicioAdicional>,
    @InjectRepository(ClienteBloqueado)
    private readonly bloqueadoRepo: Repository<ClienteBloqueado>,
    @InjectRepository(DocumentoUsuario)
    private readonly docsRepo: Repository<DocumentoUsuario>,
    @InjectRepository(Pago)
    private readonly pagoRepo: Repository<Pago>,
    @InjectRepository(Alquiler)
    private readonly alquilerRepo: Repository<Alquiler>,
    @InjectRepository(Sucursal)
    private readonly sucursalRepo: Repository<Sucursal>,
  ) {}

  private baseRelations() {
    return {
      cliente: { perfil: true },
      vehiculo: { categoria: true },
      sucursal_recojo: true,
      sucursal_devolucion: true,
      servicios: { servicio: true },
      conductores: true,
      pagos: true,
      alquileres: true,
    };
  }

  async findById(id: string, relations?: object): Promise<Reserva | null> {
    return this.reservaRepo.findOne({
      where: { id },
      relations: relations ?? this.baseRelations(),
    });
  }

  async findAllWithFilters(
    query: ReservasQueryDto,
    actor: AuthUser,
  ): Promise<{
    data: Reserva[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.reservaRepo
      .createQueryBuilder('reserva')
      .leftJoinAndSelect('reserva.cliente', 'cliente')
      .leftJoinAndSelect('cliente.perfil', 'perfil')
      .leftJoinAndSelect('reserva.vehiculo', 'vehiculo')
      .leftJoinAndSelect('reserva.sucursal_recojo', 'sucursal_recojo')
      .leftJoinAndSelect('reserva.sucursal_devolucion', 'sucursal_devolucion')
      .leftJoinAndSelect('reserva.servicios', 'servicios')
      .leftJoinAndSelect('servicios.servicio', 'servicio_adicional')
      .leftJoinAndSelect('reserva.conductores', 'conductores')
      .leftJoinAndSelect('reserva.pagos', 'pagos')
      .leftJoinAndSelect('reserva.alquileres', 'alquileres')
      .orderBy('reserva.fecha_creacion', 'DESC');

    if (actor.role === RolesEnum.CLIENTE) {
      qb.andWhere('reserva.cliente_id = :clienteId', {
        clienteId: actor.id,
      });
    }
    if (query?.estado)
      qb.andWhere('reserva.estado = :estado', { estado: query.estado });
    if (query?.cliente_id) {
      qb.andWhere('reserva.cliente_id = :clienteId', {
        clienteId: query.cliente_id,
      });
    }
    if (query?.vehiculo_id) {
      qb.andWhere('reserva.vehiculo_id = :vehiculoId', {
        vehiculoId: query.vehiculo_id,
      });
    }
    if (query?.sucursal_id) {
      qb.andWhere(
        '(reserva.sucursal_recojo_id = :sucursalId OR reserva.sucursal_devolucion_id = :sucursalId)',
        { sucursalId: query.sucursal_id },
      );
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findMine(actor: AuthUser): Promise<Reserva[]> {
    return this.reservaRepo.find({
      where: { cliente_id: actor.id },
      relations: {
        vehiculo: { categoria: true },
        sucursal_recojo: true,
        sucursal_devolucion: true,
        servicios: { servicio: true },
        conductores: true,
        pagos: true,
        alquileres: true,
      },
      order: { fecha_creacion: 'DESC' },
    });
  }

  async findVehiculoById(
    id: string,
    relations?: object,
  ): Promise<Vehiculo | null> {
    return this.vehiculoRepo.findOne({
      where: { id },
      relations: relations ?? {
        categoria: true,
        sucursal_actual: { empresa: true },
      },
    });
  }

  async findUserById(id: string, relations?: object): Promise<User | null> {
    return this.userRepo.findOne({
      where: { id },
      relations: relations ?? { perfil: true },
    });
  }

  async findServicioById(id: string): Promise<ServicioAdicional | null> {
    return this.servicioRepo.findOne({ where: { id } });
  }

  async findBloqueadoByClienteId(
    clienteId: string,
  ): Promise<ClienteBloqueado | null> {
    return this.bloqueadoRepo.findOne({
      where: { cliente_id: clienteId, esta_activo: true },
    });
  }

  async findDocumentosByUsuarioId(
    usuarioId: string,
  ): Promise<DocumentoUsuario[]> {
    return this.docsRepo.find({
      where: { usuario_id: usuarioId },
    });
  }

  async countReservasActivas(clienteId: string): Promise<number> {
    return this.reservaRepo.count({
      where: {
        cliente_id: clienteId,
        estado: In([
          ReservaEstado.RESERVADA_TEMPORAL,
          ReservaEstado.PENDIENTE_PAGO_RESERVA,
          ReservaEstado.RESERVADA,
          ReservaEstado.PENDIENTE_PAGO_SALDO,
          ReservaEstado.PAGADA,
          ReservaEstado.EN_CURSO,
        ]),
      },
    });
  }

  async countReservasSolapadas(
    vehiculoId: string,
    inicio: Date,
    fin: Date,
  ): Promise<number> {
    const count = await this.reservaRepo
      .createQueryBuilder('r')
      .where('r.vehiculo_id = :vehiculoId', { vehiculoId })
      .andWhere('r.estado IN (:...estados)', {
        estados: [
          ReservaEstado.RESERVADA_TEMPORAL,
          ReservaEstado.PENDIENTE_PAGO_RESERVA,
          ReservaEstado.RESERVADA,
          ReservaEstado.PENDIENTE_PAGO_SALDO,
          ReservaEstado.PAGADA,
          ReservaEstado.EN_CURSO,
        ],
      })
      .andWhere(
        'r.fecha_inicio_programada < :fin AND r.fecha_fin_programada > :inicio',
        { inicio, fin },
      )
      .getCount();
    return count;
  }

  async generarCodigoReserva(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.reservaRepo.count();
    return `ALQ-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  async save(entity: Reserva): Promise<Reserva> {
    return this.reservaRepo.save(entity);
  }

  create(entityLike: Partial<Reserva>): Reserva {
    return this.reservaRepo.create(entityLike);
  }

  async savePago(entity: Pago): Promise<Pago> {
    return this.pagoRepo.save(entity);
  }

  createPago(entityLike: Partial<Pago>): Pago {
    return this.pagoRepo.create(entityLike);
  }

  async createAlquiler(entityLike: Partial<Alquiler>): Promise<Alquiler> {
    const alquiler = this.alquilerRepo.create(entityLike);
    return this.alquilerRepo.save(alquiler);
  }

  async findAlquilerByReservaId(reservaId: string): Promise<Alquiler | null> {
    return this.alquilerRepo.findOne({
      where: { reserva_id: reservaId },
    });
  }

  async updateVehiculoEstado(id: string, estado: string): Promise<void> {
    await this.vehiculoRepo.update(id, { estado: estado as any });
  }

  async findSucursalById(id: string): Promise<Sucursal | null> {
    return this.sucursalRepo.findOne({ where: { id } });
  }

  createAlquilerEntity(entityLike: Partial<Alquiler>): Alquiler {
    return this.alquilerRepo.create(entityLike);
  }

  get manager() {
    return this.reservaRepo.manager;
  }

  async findReservasByQuery(
    queryBuilder: (qb: any) => void,
  ): Promise<Reserva[]> {
    const qb = this.reservaRepo
      .createQueryBuilder('reserva')
      .leftJoinAndSelect('reserva.cliente', 'cliente')
      .leftJoinAndSelect('cliente.perfil', 'perfil')
      .leftJoinAndSelect('reserva.vehiculo', 'vehiculo')
      .leftJoinAndSelect('vehiculo.categoria', 'categoria')
      .leftJoinAndSelect('reserva.sucursal_recojo', 'sucursal_recojo')
      .leftJoinAndSelect('reserva.sucursal_devolucion', 'sucursal_devolucion')
      .leftJoinAndSelect('reserva.pagos', 'pagos')
      .leftJoinAndSelect('reserva.servicios', 'servicios')
      .leftJoinAndSelect('servicios.servicio', 'servicio_adicional')
      .leftJoinAndSelect('reserva.alquileres', 'alquileres')
      .orderBy('reserva.fecha_creacion', 'DESC')
      .take(20);

    queryBuilder(qb);
    return qb.getMany();
  }
}
