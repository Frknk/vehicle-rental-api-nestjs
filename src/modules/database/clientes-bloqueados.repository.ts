import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClienteBloqueado } from 'src/database/entities/cliente-bloqueado.entity';

@Injectable()
export class ClientesBloqueadosRepository {
  constructor(
    @InjectRepository(ClienteBloqueado)
    private readonly repo: Repository<ClienteBloqueado>,
  ) {}

  async findById(id: string): Promise<ClienteBloqueado | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findActivoByCliente(
    clienteId: string,
  ): Promise<ClienteBloqueado | null> {
    return this.repo.findOne({
      where: { cliente_id: clienteId, esta_activo: true },
    });
  }

  async isBlocked(clienteId: string): Promise<boolean> {
    const blocked = await this.findActivoByCliente(clienteId);
    return !!blocked;
  }

  async findAllWithCliente(): Promise<ClienteBloqueado[]> {
    return this.repo.find({
      relations: { cliente: true },
      order: { fecha_bloqueo: 'DESC' },
    });
  }

  async save(entity: ClienteBloqueado): Promise<ClienteBloqueado> {
    return this.repo.save(entity);
  }

  create(dto: Partial<ClienteBloqueado>): ClienteBloqueado {
    return this.repo.create(dto);
  }
}
