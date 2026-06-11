import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClienteBloqueado } from './entities/cliente-bloqueado.entity';
import { CreateClienteBloqueadoDto } from './dto/create-cliente-bloqueado.dto';

@Injectable()
export class ClientesBloqueadosService {
  constructor(
    @InjectRepository(ClienteBloqueado)
    private readonly repository: Repository<ClienteBloqueado>,
  ) {}

  async create(dto: CreateClienteBloqueadoDto): Promise<ClienteBloqueado> {
    const existing = await this.repository.findOne({
      where: { cliente_id: dto.cliente_id, esta_activo: true },
    });
    if (existing) throw new ConflictException('El cliente ya está bloqueado');
    const entity = this.repository.create({
      cliente: { id: dto.cliente_id },
      motivo: dto.motivo,
    });
    return this.repository.save(entity);
  }

  async isBlocked(clienteId: string): Promise<boolean> {
    const blocked = await this.repository.findOne({
      where: { cliente_id: clienteId, esta_activo: true },
    });
    return !!blocked;
  }

  async desbloquear(clienteId: string): Promise<void> {
    const entity = await this.repository.findOne({
      where: { cliente_id: clienteId, esta_activo: true },
    });
    if (!entity) throw new NotFoundException('Cliente no está bloqueado');
    entity.esta_activo = false;
    entity.fecha_desbloqueo = new Date();
    await this.repository.save(entity);
  }

  async findAll(): Promise<ClienteBloqueado[]> {
    return this.repository.find({
      relations: { cliente: true },
      order: { fecha_bloqueo: 'DESC' },
    });
  }
}
