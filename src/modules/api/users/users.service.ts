import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from 'src/database/entities/user.entity';
import { Perfil } from 'src/database/entities/perfil.entity';
import { Empresa } from 'src/database/entities/empresa.entity';
import { UsersRepository } from 'src/modules/database/users.repository';
import { RolesRepository } from 'src/modules/database/roles.repository';
import { PerfilesRepository } from 'src/modules/database/perfiles.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PerfilesService } from 'src/modules/api/perfiles/perfiles.service';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { AccessScopeService } from 'src/modules/api/permisos/access-scope.service';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { RolesService } from 'src/modules/api/roles/roles.service';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly rolesRepository: RolesRepository,
    private readonly perfilesRepository: PerfilesRepository,
    private readonly perfilesService: PerfilesService,
    private readonly rolesService: RolesService,
    private readonly accessScope: AccessScopeService,
    private readonly fleetScope: FleetScopeService,
  ) {}

  private omitPassword(user: User): Omit<User, 'password_hash'> {
    const { password_hash, ...result } = user;
    return result;
  }

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  async create(data: Partial<User> | CreateUserDto, actor?: AuthUser) {
    if ('password' in data && data.password) {
      return this.createFromDto(data, actor);
    }

    const saved = await this.usersRepository.create(data);
    await this.perfilesService.createBlankForUser(saved.id);
    return this.findOne(saved.id, actor);
  }

  private async resolveRoleForCreate(
    dto: CreateUserDto,
    actor?: AuthUser,
  ): Promise<import('src/database/entities/role.entity').Role> {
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

    const role = await this.rolesRepository.findById(dto.roleId);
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
    const empresa = await this.usersRepository.findEmpresaById(empresaId);
    if (!empresa) {
      throw new NotFoundException(`Empresa con ID ${empresaId} no encontrada`);
    }
    return empresa;
  }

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
    await this.usersRepository.updateEmpresa(empresaId, {
      admin_usuario: { id: userId },
    });
  }

  private async unlinkAdminFromEmpresa(userId: string): Promise<void> {
    await this.usersRepository.unlinkAdminFromEmpresa(userId);
  }

  private async createFromDto(dto: CreateUserDto, actor?: AuthUser) {
    const exists = await this.findByEmail(dto.email);
    if (exists) {
      throw new BadRequestException('El email ya está registrado');
    }

    const role = await this.resolveRoleForCreate(dto, actor);
    if (role.nombre === RolesEnum.SUPER_ADMIN) {
      const count = await this.usersRepository.countSuperAdmin();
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

    const user = await this.usersRepository.create({
      email: dto.email,
      password_hash,
      role,
      esta_activo: dto.esta_activo ?? true,
    });

    await this.perfilesService.createBlankForUser(user.id, empresaId);

    if (role.nombre === RolesEnum.EMPLEADO) {
      if (!dto.sucursal_id) {
        throw new BadRequestException(
          'Un EMPLEADO debe tener al menos una sucursal asignada',
        );
      }
      await this.assignSucursalToEmpleado(user.id, dto.sucursal_id, actor);
    }

    if (role.nombre === RolesEnum.ADMIN && empresaId) {
      await this.linkAdminToEmpresa(empresaId, user.id);
    }

    return this.findOne(user.id, actor);
  }

  async findAll(actor: AuthUser) {
    const users = await this.usersRepository.findAllScoped(actor);
    return users.map((u) => this.omitPassword(u));
  }

  async findOne(id: string, actor?: AuthUser) {
    const row = await this.usersRepository.findById(id);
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
    const row = await this.usersRepository.findById(id);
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
        const role = await this.rolesRepository.findById(dto.roleId);
        if (!role) {
          throw new NotFoundException(`Rol con ID ${dto.roleId} no encontrado`);
        }
        newRoleName = role.nombre;
        updateData.role = role;
      }
    }

    if (dto.esta_activo !== undefined) updateData.esta_activo = dto.esta_activo;

    const updatedUser = this.usersRepository.merge(user, updateData);
    await this.usersRepository.save(updatedUser);

    if (dto.empresa_id !== undefined && actor.role === RolesEnum.SUPER_ADMIN) {
      const perfil = await this.perfilesRepository.findByUsuarioId(user.id, {
        empresa: true,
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

    const perfil = await this.perfilesRepository.findByUsuarioId(usuarioId, {
      empresa: true,
      sucursal: true,
    });
    if (!perfil) {
      throw new NotFoundException('Perfil del usuario no encontrado');
    }

    if (!sucursalId) {
      perfil.sucursal = null;
      await this.perfilesRepository.save(perfil);
      await this.usersRepository.deleteEmpleadoSucursalAssignments(usuarioId);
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

    await this.usersRepository.deleteEmpleadoSucursalAssignments(usuarioId);

    await this.addSucursalAssignment(usuarioId, sucursal.id, actor);
  }

  async addSucursalAssignment(
    usuarioId: string,
    sucursalId: string,
    actor: AuthUser,
  ) {
    const row = await this.usersRepository.findById(usuarioId);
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
    const exists = await this.usersRepository.findEmpleadoSucursal({
      empleado: { id: usuarioId },
      sucursal: { id: sucursal.id },
      esta_activo: true,
    });
    if (exists) {
      throw new BadRequestException(
        'El empleado ya está asignado a esta sucursal',
      );
    }

    const asignacion = this.usersRepository.createEmpleadoSucursal({
      empleado: { id: usuarioId } as User,
      sucursal,
      empresa: { id: sucursal.empresa_id } as Empresa,
      esta_activo: true,
      fecha_terminacion: null,
    });
    return this.usersRepository.saveEmpleadoSucursal(asignacion);
  }

  async listSucursalAssignments(usuarioId: string, actor: AuthUser) {
    const row = await this.usersRepository.findById(usuarioId);
    const user = this.accessScope.ensureFound(row, 'Usuario no encontrado');
    this.accessScope.assertUserReadable(actor, user);
    return this.usersRepository.findEmpleadoSucursalAssignments(usuarioId);
  }

  async remove(id: string, actor: AuthUser) {
    const row = await this.usersRepository.findById(id);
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
