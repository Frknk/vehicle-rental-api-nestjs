import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Perfil } from 'src/database/entities/perfil.entity';
import { User } from 'src/database/entities/user.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { Sucursal } from 'src/database/entities/sucursal.entity';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';

@Injectable()
export class PerfilesRepository {
  constructor(
    @InjectRepository(Perfil)
    private readonly repo: Repository<Perfil>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,

    @InjectRepository(Sucursal)
    private readonly sucursalRepo: Repository<Sucursal>,
  ) {}

  async findById(
    id: string,
    relations?: Record<string, any>,
  ): Promise<Perfil | null> {
    return this.repo.findOne({
      where: { id },
      relations: relations ?? { usuario: { role: true }, empresa: true },
    });
  }

  async findByUsuarioId(
    usuarioId: string,
    relations?: Record<string, any>,
  ): Promise<Perfil | null> {
    return this.repo.findOne({
      where: { usuario_id: usuarioId },
      relations: relations ?? { empresa: true },
    });
  }

  async create(data: Partial<Perfil>): Promise<Perfil> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async save(entity: Perfil): Promise<Perfil> {
    return this.repo.save(entity);
  }

  async findAllScoped(actor: AuthUser): Promise<Perfil[]> {
    const qb = this.repo
      .createQueryBuilder('perfil')
      .leftJoinAndSelect('perfil.usuario', 'usuario')
      .leftJoinAndSelect('usuario.role', 'role')
      .leftJoinAndSelect('perfil.empresa', 'empresa');

    if (actor.role === RolesEnum.ADMIN) {
      qb.where(
        '(perfil.usuario_id = :usuarioId OR (role.nombre = :empleadoRole AND empresa.id = :empresaId))',
        {
          usuarioId: actor.id,
          empleadoRole: RolesEnum.EMPLEADO,
          empresaId: actor.empresaId,
        },
      );
    } else if (
      actor.role === RolesEnum.EMPLEADO ||
      actor.role === RolesEnum.CLIENTE
    ) {
      qb.where('perfil.usuario_id = :usuarioId', { usuarioId: actor.id });
    }

    return qb.getMany();
  }

  async findUserById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id } });
  }

  async findEmpresaById(id: string): Promise<Empresa | null> {
    return this.empresaRepo.findOne({ where: { id } });
  }

  async findSucursalById(id: string): Promise<Sucursal | null> {
    return this.sucursalRepo.findOne({ where: { id } });
  }
}
