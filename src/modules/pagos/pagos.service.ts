import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pago } from './entities/pago.entity';
import { Alquiler } from 'src/modules/alquileres/entities/alquiler.entity';
import { CreatePagoDto } from './dto/create-pago.dto';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';

@Injectable()
export class PagosService {
  constructor(
    @InjectRepository(Pago)
    private readonly pagoRepository: Repository<Pago>,
    @InjectRepository(Alquiler)
    private readonly alquilerRepository: Repository<Alquiler>,
  ) {}

  async create(dto: CreatePagoDto, _actor: AuthUser): Promise<Pago> {
    const alquiler = await this.alquilerRepository.findOne({
      where: { id: dto.alquiler_id },
    });
    if (!alquiler) throw new NotFoundException('Alquiler no encontrado');

    const entity = this.pagoRepository.create({
      alquiler: { id: dto.alquiler_id } as Alquiler,
      monto: dto.monto,
      metodo_pago: dto.metodo_pago,
      estado_pago: 'PENDIENTE',
      tipo_pago: dto.tipo_pago ?? 'SALDO',
      transaccion_referencia: dto.transaccion_referencia ?? null,
    });
    return this.pagoRepository.save(entity);
  }

  async confirmarPago(id: string, actor: AuthUser): Promise<Pago> {
    if (actor.role === RolesEnum.CLIENTE) {
      throw new BadRequestException('No puedes confirmar pagos');
    }
    const pago = await this.pagoRepository.findOne({ where: { id } });
    if (!pago) throw new NotFoundException('Pago no encontrado');
    pago.estado_pago = 'PAGADO';
    pago.fecha_pago = new Date();
    return this.pagoRepository.save(pago);
  }

  async findByAlquiler(alquilerId: string): Promise<Pago[]> {
    return this.pagoRepository.find({
      where: { alquiler_id: alquilerId },
      order: { fecha_creacion: 'DESC' },
    });
  }
}
