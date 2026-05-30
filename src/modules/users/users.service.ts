import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/modules/users/entities/user.entity';
import { Role } from 'src/modules/roles/entities/role.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PerfilesService } from '../perfiles/perfiles.service';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/permisos/access-scope.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { RolesService } from '../roles/roles.service';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';
import { Empresa } from 'src/modules/empresas/entities/empresa.entity';
import { FleetScopeService } from 'src/modules/permisos/fleet-scope.service';
import { EmpleadoSucursal } from 'src/modules/sucursales/entities/empleado-sucursal.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,

    @InjectRepository(Perfil)
    private readonly perfilesRepository: Repository<Perfil>,

    @InjectRepository(Empresa)
    private readonly empresaRepository: Repository<Empresa>,

    @InjectRepository(EmpleadoSucursal)
    private readonly empleadoSucursalRepository: Repository<EmpleadoSucursal>,

    private readonly perfilesService: PerfilesService,
    private readonly rolesService: RolesService,
    private readonly accessScope: AccessScopeService,
    private readonly fleetScope: FleetScopeService,
  ) {}

  private omitPassword(user: User): Omit<User, 'password_hash'> {
    const { password_hash, ...result } = user;
    return result;
  }

  private userRelations = {
    role: true,
    perfil: { empresa: true, sucursal: true },
  } as const;

  async findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      relations: this.userRelations,
    });
  }

  async create(data: Partial<User> | CreateUserDto, actor?: AuthUser) {
    if ('password' in data && data.password) {
      return this.createFromDto(data, actor);
    }

    const saved = await this.usersRepository.save(data as Partial<User>);
    await this.perfilesService.createBlankForUser(saved.id);
    return this.findOne(saved.id, actor);
  }

  private async resolveRoleForCreate(
    dto: CreateUserDto,
    actor?: AuthUser,
  ): Promise<Role> {
    if (actor?.role === RolesEnum.ADMIN) {
      const empleadoRole = await this.rolesService.findByName(
        RolesEnum.EMPLEADO,
      );
      if (!empleadoRole) {
        throw new BadRequestException('El rol EMPLEADO no existe');
      }
      return empleadoRole;
    }

    if (!dto.roleId) {
      throw new BadRequestException('Debes seleccionar un rol');
    }

    const role = await this.rolesRepository.findOne({
      where: { id: dto.roleId },
    });
    if (!role) {
      throw new NotFoundException(`Rol con ID ${dto.roleId} no encontrado`);
    }

    if (actor?.role === RolesEnum.SUPER_ADMIN) {
      if (
        role.nombre !== RolesEnum.ADMIN &&
        role.nombre !== RolesEnum.EMPLEADO
      ) {
        throw new BadRequestException(
          'Solo puedes crear usuarios con rol ADMIN o EMPLEADO',
        );
      }
    }

    return role;
  }

  private async assertEmpresaExists(empresaId: string): Promise<Empresa> {
    const empresa = await this.empresaRepository.findOne({
      where: { id: empresaId },
      relations: { admin_usuario: true },
    });
    if (!empresa) {
      throw new NotFoundException(`Empresa con ID ${empresaId} no encontrada`);
    }
    return empresa;
  }

  /** Garantiza 1 solo ADMIN por empresa usando columna empresas.admin_usuario_id. */
  private async assertEmpresaSinAdmin(
    empresaId: string,
    excludeUserId?: string,
  ): Promise<void> {
    const empresa = await this.assertEmpresaExists(empresaId);

    if (
      empresa.admin_usuario_id &&
      empresa.admin_usuario_id !== excludeUserId
    ) {
      throw new BadRequestException(
        'Esta empresa ya tiene un administrador asignado',
      );
    }
  }

  private async linkAdminToEmpresa(
    empresaId: string,
    userId: string,
  ): Promise<void> {
    await this.assertEmpresaSinAdmin(empresaId, userId);
    await this.empresaRepository.update(empresaId, {
      admin_usuario: { id: userId },
    });
  }

  private async unlinkAdminFromEmpresa(userId: string): Promise<void> {
    await this.empresaRepository
      .createQueryBuilder()
      .update(Empresa)
      .set({ admin_usuario: null })
      .where('admin_usuario_id = :userId', { userId })
      .execute();
  }

  private async createFromDto(dto: CreateUserDto, actor?: AuthUser) {
    const exists = await this.findByEmail(dto.email);
    if (exists) {
      throw new BadRequestException('El email ya está registrado');
    }

    const role = await this.resolveRoleForCreate(dto, actor);
    if (role.nombre === RolesEnum.SUPER_ADMIN) {
      const count = await this.usersRepository
        .createQueryBuilder('u')
        .leftJoin('u.role', 'r')
        .where('r.nombre = :role', { role: RolesEnum.SUPER_ADMIN })
        .getCount();
      if (count > 0) {
        throw new BadRequestException(
          'No puede existir más de un ADMIN_GENERAL en el sistema',
        );
      }
    }
    const password_hash = await bcrypt.hash(dto.password, 10);

    let empresaId: string | null = null;

    if (actor?.role === RolesEnum.ADMIN) {
      empresaId = this.accessScope.requireEmpresaAsignada(actor);
      if (role.nombre !== RolesEnum.EMPLEADO) {
        throw new BadRequestException('Solo puedes crear empleados');
      }
    } else if (actor?.role === RolesEnum.SUPER_ADMIN) {
      if (!dto.empresa_id) {
        throw new BadRequestException(
          'Debes asignar una empresa al crear ADMIN o EMPLEADO',
        );
      }
      empresaId = dto.empresa_id;
      await this.assertEmpresaExists(empresaId);

      if (role.nombre === RolesEnum.ADMIN) {
        await this.assertEmpresaSinAdmin(empresaId);
      }
    }

    const user = this.usersRepository.create({
      email: dto.email,
      password_hash,
      role,
      esta_activo: dto.esta_activo ?? true,
      perfil_completado: dto.perfil_completado ?? false,
    });

    const saved = await this.usersRepository.save(user);

    await this.perfilesService.createBlankForUser(saved.id, empresaId);

    if (role.nombre === RolesEnum.EMPLEADO) {
      if (!dto.sucursal_id) {
        throw new BadRequestException(
          'Un EMPLEADO debe tener al menos una sucursal asignada',
        );
      }
      await this.assignSucursalToEmpleado(saved.id, dto.sucursal_id, actor);
    }

    if (role.nombre === RolesEnum.ADMIN && empresaId) {
      await this.linkAdminToEmpresa(empresaId, saved.id);
    }

    return this.findOne(saved.id, actor);
  }

  async findAll(actor: AuthUser) {
    const qb = this.usersRepository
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
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.where('empresa.id = :empresaId', { empresaId }).andWhere(
        'role.nombre = :rol',
        { rol: RolesEnum.EMPLEADO },
      );
    } else if (actor.role === RolesEnum.EMPLEADO) {
      const empresaId = this.accessScope.requireEmpresaAsignada(actor);
      qb.where('empresa.id = :empresaId', { empresaId }).andWhere(
        'role.nombre = :rol',
        { rol: RolesEnum.CLIENTE },
      );
    }

    const users = await qb.getMany();
    return users.map((u) => this.omitPassword(u));
  }

  async findOne(id: string, actor?: AuthUser) {
    const row = await this.usersRepository.findOne({
      where: { id },
      relations: this.userRelations,
    });
    const user = this.accessScope.ensureFound(
      row,
      `Usuario con ID ${id} no encontrado`,
    );

    if (actor) {
      this.accessScope.assertUserReadable(actor, user);
    }

    return this.omitPassword(user);
  }

  async updateLastLogin(id: string) {
    await this.usersRepository.update(id, { ultimo_login: new Date() });
  }

  async update(id: string, dto: UpdateUserDto, actor: AuthUser) {
    const row = await this.usersRepository.findOne({
      where: { id },
      relations: this.userRelations,
    });
    const user = this.accessScope.ensureFound(
      row,
      `Usuario con ID ${id} no encontrado`,
    );
    this.accessScope.assertUserWritable(actor, user);

    if (actor.role === RolesEnum.ADMIN && dto.roleId) {
      throw new ForbiddenException('No puedes cambiar el rol del empleado');
    }

    const updateData: Partial<User> = {};
    const previousRole = user.role?.nombre;
    const previousEmpresaId = user.perfil?.empresa?.id ?? null;

    if (dto.email) {
      if (dto.email !== user.email) {
        const exists = await this.findByEmail(dto.email);
        if (exists) {
          throw new BadRequestException('El email ya está en uso');
        }
      }
      updateData.email = dto.email;
    }

    if (dto.password) {
      updateData.password_hash = await bcrypt.hash(dto.password, 10);
    }

    let newRoleName = previousRole;

    if (dto.roleId !== undefined && actor.role !== RolesEnum.ADMIN) {
      if (dto.roleId === null) {
        updateData.role = null;
        newRoleName = undefined;
      } else {
        const role = await this.rolesRepository.findOne({
          where: { id: dto.roleId },
        });
        if (!role) {
          throw new NotFoundException(`Rol con ID ${dto.roleId} no encontrado`);
        }
        newRoleName = role.nombre;
        updateData.role = role;
      }
    }

    if (dto.esta_activo !== undefined) updateData.esta_activo = dto.esta_activo;
    if (dto.perfil_completado !== undefined) {
      updateData.perfil_completado = dto.perfil_completado;
    }

    const updatedUser = this.usersRepository.merge(user, updateData);
    await this.usersRepository.save(updatedUser);

    // SUPER_ADMIN puede reasignar empresa en el perfil
    if (dto.empresa_id !== undefined && actor.role === RolesEnum.SUPER_ADMIN) {
      const perfil = await this.perfilesRepository.findOne({
        where: { usuario_id: user.id },
        relations: { empresa: true },
      });
      if (!perfil) {
        throw new NotFoundException('Perfil del usuario no encontrado');
      }

      if (!dto.empresa_id) {
        throw new BadRequestException(
          'ADMIN y EMPLEADO deben estar asociados a una empresa',
        );
      }

      await this.assertEmpresaExists(dto.empresa_id);

      const targetRole = newRoleName ?? previousRole;
      if (targetRole === RolesEnum.ADMIN) {
        await this.assertEmpresaSinAdmin(dto.empresa_id, user.id);
        await this.unlinkAdminFromEmpresa(user.id);
        await this.linkAdminToEmpresa(dto.empresa_id, user.id);
      } else if (previousRole === RolesEnum.ADMIN) {
        await this.unlinkAdminFromEmpresa(user.id);
      }

      perfil.empresa = { id: dto.empresa_id } as Empresa;
      await this.perfilesRepository.save(perfil);
    } else if (
      newRoleName === RolesEnum.ADMIN &&
      previousRole !== RolesEnum.ADMIN &&
      actor.role === RolesEnum.SUPER_ADMIN
    ) {
      const empresaId = user.perfil?.empresa?.id;
      if (!empresaId) {
        throw new BadRequestException(
          'Asigna una empresa antes de convertir al usuario en ADMIN',
        );
      }
      await this.linkAdminToEmpresa(empresaId, user.id);
    } else if (
      previousRole === RolesEnum.ADMIN &&
      newRoleName !== RolesEnum.ADMIN
    ) {
      await this.unlinkAdminFromEmpresa(user.id);
    }

    if (
      dto.sucursal_id !== undefined &&
      (actor.role === RolesEnum.SUPER_ADMIN || actor.role === RolesEnum.ADMIN)
    ) {
      const targetRole = newRoleName ?? previousRole;
      if (targetRole !== RolesEnum.EMPLEADO) {
        throw new BadRequestException(
          'Solo los empleados pueden tener sucursal asignada',
        );
      }
      await this.assignSucursalToEmpleado(user.id, dto.sucursal_id, actor);
    }

    return this.findOne(id, actor);
  }

  private async assignSucursalToEmpleado(
    usuarioId: string,
    sucursalId: string | null,
    actor?: AuthUser,
  ): Promise<void> {
    if (!actor) return;

    const perfil = await this.perfilesRepository.findOne({
      where: { usuario_id: usuarioId },
      relations: { empresa: true, sucursal: true },
    });
    if (!perfil) {
      throw new NotFoundException('Perfil del usuario no encontrado');
    }

    if (!sucursalId) {
      perfil.sucursal = null;
      await this.perfilesRepository.save(perfil);
      await this.empleadoSucursalRepository
        .createQueryBuilder()
        .delete()
        .where('empleado_id = :empleadoId', { empleadoId: usuarioId })
        .execute();
      return;
    }

    const sucursal = await this.fleetScope.resolveSucursalForActor(
      actor,
      sucursalId,
    );

    const empresaId = perfil.empresa?.id ?? null;
    if (empresaId && sucursal.empresa_id !== empresaId) {
      throw new BadRequestException(
        'La sucursal debe pertenecer a la misma empresa del empleado',
      );
    }

    perfil.sucursal = sucursal;
    await this.perfilesRepository.save(perfil);

    await this.empleadoSucursalRepository
      .createQueryBuilder()
      .delete()
      .where('empleado_id = :empleadoId', { empleadoId: usuarioId })
      .execute();

    await this.addSucursalAssignment(usuarioId, sucursal.id, actor);
  }

  async addSucursalAssignment(
    usuarioId: string,
    sucursalId: string,
    actor: AuthUser,
  ) {
    const row = await this.usersRepository.findOne({
      where: { id: usuarioId },
      relations: this.userRelations,
    });
    const user = this.accessScope.ensureFound(row, 'Usuario no encontrado');
    this.accessScope.assertUserWritable(actor, user);
    if (user.role?.nombre !== RolesEnum.EMPLEADO) {
      throw new BadRequestException(
        'Solo se pueden asignar sucursales a EMPLEADOS',
      );
    }

    const sucursal = await this.fleetScope.resolveSucursalForActor(
      actor,
      sucursalId,
    );
    const exists = await this.empleadoSucursalRepository.findOne({
      where: {
        empleado: { id: usuarioId },
        sucursal: { id: sucursal.id },
        esta_activo: true,
      },
      relations: { empleado: true, sucursal: true },
    });
    if (exists) {
      throw new BadRequestException(
        'El empleado ya está asignado a esta sucursal',
      );
    }

    const asignacion = this.empleadoSucursalRepository.create({
      empleado: { id: usuarioId } as User,
      sucursal,
      empresa: { id: sucursal.empresa_id } as Empresa,
      esta_activo: true,
      fecha_terminacion: null,
    });
    return this.empleadoSucursalRepository.save(asignacion);
  }

  async listSucursalAssignments(usuarioId: string, actor: AuthUser) {
    const row = await this.usersRepository.findOne({
      where: { id: usuarioId },
      relations: this.userRelations,
    });
    const user = this.accessScope.ensureFound(row, 'Usuario no encontrado');
    this.accessScope.assertUserReadable(actor, user);
    return this.empleadoSucursalRepository.find({
      where: { empleado: { id: usuarioId }, esta_activo: true },
      relations: { sucursal: true, empresa: true },
      order: { fecha_asignacion: 'DESC' },
    });
  }

  async remove(id: string, actor: AuthUser) {
    const row = await this.usersRepository.findOne({
      where: { id },
      relations: this.userRelations,
    });
    const user = this.accessScope.ensureFound(
      row,
      `Usuario con ID ${id} no encontrado`,
    );
    this.accessScope.assertUserWritable(actor, user);

    if (user.role?.nombre === RolesEnum.ADMIN) {
      await this.unlinkAdminFromEmpresa(user.id);
    }

    await this.usersRepository.remove(user);
    return { message: 'Usuario eliminado exitosamente' };
  }
}
