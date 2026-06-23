import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { EmpleadoSucursal } from 'src/database/entities/empleado-sucursal.entity';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { RolesEnum } from 'src/database/enums/roles.enum';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,

    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,

    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,

    @InjectRepository(EmpleadoSucursal)
    private readonly empleadoSucursalRepo: Repository<EmpleadoSucursal>,
  ) {}

  private userRelations = {
    role: true,
    perfil: { empresa: true, sucursal: true },
  } as const;

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({
      where: { email },
      relations: this.userRelations,
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.repo.findOne({
      where: { id },
      relations: this.userRelations,
    });
  }

  async create(data: Record<string, any>): Promise<User> {
    const entity: User = this.repo.create(data as unknown as DeepPartial<User>);
    return this.repo.save(entity);
  }

  async save(entity: User): Promise<User> {
    return this.repo.save(entity);
  }

  async update(id: string, partial: Partial<User>): Promise<void> {
    await this.repo.update(id, partial);
  }

  merge(target: User, partial: Partial<User>): User {
    return this.repo.merge(target, partial);
  }

  async remove(entity: User): Promise<User> {
    return this.repo.remove(entity);
  }

  async findAllScoped(actor: AuthUser): Promise<User[]> {
    const qb = this.repo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.perfil', 'perfil')
      .leftJoinAndSelect('perfil.empresa', 'empresa')
      .leftJoinAndSelect('perfil.sucursal', 'sucursal');

    if (actor.role === RolesEnum.SUPER_ADMIN) {
      qb.where('role.nombre IN (:...roles)', {
        roles: [RolesEnum.ADMIN, RolesEnum.EMPLEADO],
      });
    } else if (actor.role === RolesEnum.ADMIN) {
      qb.where('empresa.id = :empresaId', {
        empresaId: actor.empresaId,
      }).andWhere('role.nombre = :rol', { rol: RolesEnum.EMPLEADO });
    } else if (actor.role === RolesEnum.EMPLEADO) {
      qb.where('empresa.id = :empresaId', {
        empresaId: actor.empresaId,
      }).andWhere('role.nombre = :rol', { rol: RolesEnum.CLIENTE });
    }

    return qb.getMany();
  }

  async countSuperAdmin(): Promise<number> {
    return this.repo
      .createQueryBuilder('u')
      .leftJoin('u.role', 'r')
      .where('r.nombre = :role', { role: RolesEnum.SUPER_ADMIN })
      .getCount();
  }

  findRoleById(id: string): Promise<Role | null> {
    return this.roleRepo.findOne({ where: { id } });
  }

  findEmpresaById(id: string): Promise<Empresa | null> {
    return this.empresaRepo.findOne({
      where: { id },
      relations: { admin_usuario: true },
    });
  }

  async updateEmpresa(id: string, partial: Record<string, any>): Promise<void> {
    await this.empresaRepo.update(id, partial as any);
  }

  async unlinkAdminFromEmpresa(userId: string): Promise<void> {
    await this.empresaRepo
      .createQueryBuilder()
      .update(Empresa)
      .set({ admin_usuario: null })
      .where('admin_usuario_id = :userId', { userId })
      .execute();
  }

  async findEmpleadoSucursalAssignments(
    usuarioId: string,
    activeOnly = true,
  ): Promise<EmpleadoSucursal[]> {
    const where: any = { empleado: { id: usuarioId } };
    if (activeOnly) where.esta_activo = true;
    return this.empleadoSucursalRepo.find({
      where,
      relations: { sucursal: true, empresa: true },
      order: { fecha_asignacion: 'DESC' },
    });
  }

  async deleteEmpleadoSucursalAssignments(usuarioId: string): Promise<void> {
    await this.empleadoSucursalRepo
      .createQueryBuilder()
      .delete()
      .where('empleado_id = :empleadoId', { empleadoId: usuarioId })
      .execute();
  }

  createEmpleadoSucursal(data: Partial<EmpleadoSucursal>): EmpleadoSucursal {
    return this.empleadoSucursalRepo.create(data);
  }

  async saveEmpleadoSucursal(
    entity: EmpleadoSucursal,
  ): Promise<EmpleadoSucursal> {
    return this.empleadoSucursalRepo.save(entity);
  }

  async findEmpleadoSucursal(
    conditions: Record<string, any>,
  ): Promise<EmpleadoSucursal | null> {
    return this.empleadoSucursalRepo.findOne({
      where: conditions as any,
      relations: { empleado: true, sucursal: true },
    });
  }
}
