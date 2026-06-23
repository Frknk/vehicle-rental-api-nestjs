import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { Vehiculo } from 'src/database/entities/vehiculo.entity';
import { User } from 'src/database/entities/user.entity';

@Injectable()
export class EmpresasRepository {
  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
    @InjectRepository(Perfil)
    private readonly perfilRepo: Repository<Perfil>,
    @InjectRepository(Sucursal)
    private readonly sucursalRepo: Repository<Sucursal>,
    @InjectRepository(Vehiculo)
    private readonly vehiculoRepo: Repository<Vehiculo>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findById(id: string): Promise<Empresa | null> {
    return this.empresaRepo.findOne({ where: { id } });
  }

  async findAllPaginated(
    page: number,
    limit: number,
    relations?: object,
  ): Promise<{ data: Empresa[]; total: number }> {
    const skip = (page - 1) * limit;
    const [data, total] = await this.empresaRepo.findAndCount({
      where: { esta_activa: true },
      skip,
      take: limit,
      relations,
      order: { nombre: 'ASC' },
    });
    return { data, total };
  }

  async findSinAdministrador(): Promise<Empresa[]> {
    return this.empresaRepo.find({
      where: { admin_usuario: IsNull() },
      order: { nombre: 'ASC' },
    });
  }

  async save(entity: Empresa): Promise<Empresa> {
    return this.empresaRepo.save(entity);
  }

  create(entityLike: Partial<Empresa>): Empresa {
    return this.empresaRepo.create(entityLike);
  }

  merge(target: Empresa, source: Partial<Empresa>): Empresa {
    return this.empresaRepo.merge(target, source);
  }

  async remove(entity: Empresa): Promise<Empresa> {
    return this.empresaRepo.remove(entity);
  }

  async findPerfilByUsuarioId(usuarioId: string): Promise<Perfil | null> {
    return this.perfilRepo.findOne({
      where: { usuario_id: usuarioId },
    });
  }

  async savePerfil(entity: Perfil): Promise<Perfil> {
    return this.perfilRepo.save(entity);
  }

  async rawQuery(query: string, params?: any[]): Promise<any> {
    return this.empresaRepo.query(query, params);
  }

  get manager() {
    return this.empresaRepo.manager;
  }
}
