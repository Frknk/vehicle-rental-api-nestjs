import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PagosRepository } from 'src/modules/database/pagos.repository';
import { Pago } from 'src/database/entities/pago.entity';
import { CreatePagoDto } from './dto/create-pago.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { getPeruvianNow } from 'src/common/helpers/date-utils';

@Injectable()
export class PagosService {
  constructor(private readonly pagosRepo: PagosRepository) {}

  async create(dto: CreatePagoDto, actor: AuthUser): Promise<Pago> {
    if (!dto.reserva_id) {
      throw new BadRequestException('El pago requiere reserva_id');
    }

    const entity = this.pagosRepo.create({
      reserva: { id: dto.reserva_id },
      alquiler: dto.alquiler_id ? { id: dto.alquiler_id } : null,
      empleado: actor.role !== RolesEnum.CLIENTE ? { id: actor.id } : null,
      monto: dto.monto ?? 0,
      metodo_pago: dto.metodo_pago,
      estado_pago: 'PENDIENTE',
      tipo_pago: dto.tipo_pago ?? 'RESERVA',
      transaccion_referencia: dto.transaccion_referencia ?? null,
    });
    return this.pagosRepo.save(entity);
  }

  async findAll(query: PaginationQueryDto, actor: AuthUser) {
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const qb = this.pagosRepo
      .createQueryBuilder('pago')
      .leftJoinAndSelect('pago.reserva', 'reserva')
      .leftJoinAndSelect('pago.alquiler', 'alquiler')
      .leftJoinAndSelect('pago.empleado', 'empleado')
      .orderBy('pago.fecha_creacion', 'DESC');

    if (actor.role === RolesEnum.CLIENTE) {
      qb.andWhere('reserva.cliente_id = :clienteId', {
        clienteId: actor.id,
      });
    }

    const [data, total] = await qb.skip(skip).take(limit).getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(id: string, actor: AuthUser): Promise<Pago> {
    const pago = await this.pagosRepo.findById(id, {
      reserva: true,
      alquiler: true,
      empleado: true,
    });
    if (!pago) throw new NotFoundException('Pago no encontrado');

    if (
      actor.role === RolesEnum.CLIENTE &&
      pago.reserva.cliente_id !== actor.id
    ) {
      throw new ForbiddenException('No tienes acceso a este pago');
    }

    return pago;
  }

  async confirmar(id: string, actor: AuthUser): Promise<Pago> {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes confirmar pagos');
    }

    const pago = await this.pagosRepo.findById(id);
    if (!pago) throw new NotFoundException('Pago no encontrado');

    pago.estado_pago = 'CONFIRMADO';
    pago.fecha_pago = getPeruvianNow();
    return this.pagosRepo.save(pago);
  }

  async anular(id: string, actor: AuthUser): Promise<Pago> {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new ForbiddenException('No puedes anular pagos');
    }

    const pago = await this.pagosRepo.findById(id);
    if (!pago) throw new NotFoundException('Pago no encontrado');

    pago.estado_pago = 'ANULADO';
    return this.pagosRepo.save(pago);
  }
}
