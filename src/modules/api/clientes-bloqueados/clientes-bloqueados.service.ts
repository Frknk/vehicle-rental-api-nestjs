import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ClienteBloqueado } from 'src/database/entities/cliente-bloqueado.entity';
import { ClientesBloqueadosRepository } from 'src/modules/database/clientes-bloqueados.repository';
import { CreateClienteBloqueadoDto } from './dto/create-cliente-bloqueado.dto';

@Injectable()
export class ClientesBloqueadosService {
  constructor(private readonly repository: ClientesBloqueadosRepository) {}

  async create(dto: CreateClienteBloqueadoDto): Promise<ClienteBloqueado> {
    const existing = await this.repository.findActivoByCliente(dto.cliente_id);
    if (existing) throw new ConflictException('El cliente ya está bloqueado');
    const entity = this.repository.create({
      cliente_id: dto.cliente_id,
      motivo: dto.motivo,
    });
    return this.repository.save(entity);
  }

  async isBlocked(clienteId: string): Promise<boolean> {
    return this.repository.isBlocked(clienteId);
  }

  async desbloquear(clienteId: string): Promise<void> {
    const entity = await this.repository.findActivoByCliente(clienteId);
    if (!entity) throw new NotFoundException('Cliente no está bloqueado');
    entity.esta_activo = false;
    entity.fecha_desbloqueo = new Date();
    await this.repository.save(entity);
  }

  async findAll(): Promise<ClienteBloqueado[]> {
    return this.repository.findAllWithCliente();
  }
}
