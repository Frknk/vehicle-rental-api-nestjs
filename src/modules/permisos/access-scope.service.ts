import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';
import { AuthUser } from 'src/common/interfaces/auth-user.interface';
import { User } from 'src/modules/users/entities/user.entity';
import { Perfil } from 'src/modules/perfiles/entities/perfil.entity';

@Injectable()
export class AccessScopeService {
  isSuperAdmin(actor: AuthUser): boolean {
    return actor.role === RolesEnum.SUPER_ADMIN;
  }

  assertEmpresaReadable(actor: AuthUser, empresaId: string): void {
    if (this.isSuperAdmin(actor)) return;

    if (
      (actor.role === RolesEnum.ADMIN || actor.role === RolesEnum.EMPLEADO) &&
      actor.empresaId === empresaId
    ) {
      return;
    }

    throw new ForbiddenException('No tienes acceso a esta empresa');
  }

  assertEmpresaWritable(actor: AuthUser, empresaId: string): void {
    if (this.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.ADMIN && actor.empresaId === empresaId) {
      return;
    }

    throw new ForbiddenException('Solo puedes editar tu propia empresa');
  }

  assertCanCreateEmpresa(actor: AuthUser): void {
    if (this.isSuperAdmin(actor)) return;
    throw new ForbiddenException('No puedes crear empresas');
  }

  assertUserReadable(actor: AuthUser, target: User): void {
    if (this.isSuperAdmin(actor)) return;

    const targetRole = target.role?.nombre;
    const targetEmpresaId = target.perfil?.empresa?.id ?? null;

    if (actor.role === RolesEnum.ADMIN) {
      if (
        targetEmpresaId === actor.empresaId &&
        targetRole === RolesEnum.EMPLEADO
      ) {
        return;
      }
      throw new ForbiddenException('Solo puedes ver empleados de tu empresa');
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      if (
        targetEmpresaId === actor.empresaId &&
        targetRole === RolesEnum.CLIENTE
      ) {
        return;
      }
      throw new ForbiddenException('Solo puedes ver clientes de tu empresa');
    }

    throw new ForbiddenException('No tienes acceso a este usuario');
  }

  assertUserWritable(actor: AuthUser, target: User): void {
    if (this.isSuperAdmin(actor)) return;

    const targetRole = target.role?.nombre;
    const targetEmpresaId = target.perfil?.empresa?.id ?? null;

    if (
      actor.role === RolesEnum.ADMIN &&
      targetEmpresaId === actor.empresaId &&
      targetRole === RolesEnum.EMPLEADO
    ) {
      return;
    }

    throw new ForbiddenException(
      'Solo puedes gestionar empleados de tu empresa',
    );
  }

  assertPerfilReadable(actor: AuthUser, perfil: Perfil): void {
    if (this.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.ADMIN) {
      if (perfil.usuario_id === actor.id) return;
      const targetRole = perfil.usuario?.role?.nombre ?? null;
      const targetEmpresaId = perfil.empresa?.id ?? null;
      if (
        targetRole === RolesEnum.EMPLEADO &&
        targetEmpresaId &&
        targetEmpresaId === actor.empresaId
      ) {
        return;
      }
      throw new ForbiddenException(
        'Solo puedes ver perfiles de empleados de tu empresa',
      );
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      if (perfil.usuario_id === actor.id) return;
      throw new ForbiddenException('No puedes ver perfiles ajenos');
    }

    if (actor.role === RolesEnum.CLIENTE) {
      if (perfil.usuario_id === actor.id) return;
      throw new ForbiddenException('No puedes ver perfiles ajenos');
    }

    throw new ForbiddenException('No tienes acceso a este perfil');
  }

  assertPerfilWritable(actor: AuthUser, perfil: Perfil): void {
    if (this.isSuperAdmin(actor)) return;

    if (actor.role === RolesEnum.ADMIN) {
      if (perfil.usuario_id === actor.id) return;
      const targetRole = perfil.usuario?.role?.nombre ?? null;
      const targetEmpresaId = perfil.empresa?.id ?? null;
      if (
        targetRole === RolesEnum.EMPLEADO &&
        targetEmpresaId &&
        targetEmpresaId === actor.empresaId
      ) {
        return;
      }
      throw new ForbiddenException(
        'Solo puedes editar perfiles de empleados de tu empresa',
      );
    }

    if (actor.role === RolesEnum.EMPLEADO) {
      if (perfil.usuario_id === actor.id) return;
      throw new ForbiddenException('Solo puedes editar tu propio perfil');
    }

    if (actor.role === RolesEnum.CLIENTE) {
      if (perfil.usuario_id === actor.id) return;
      throw new ForbiddenException('Solo puedes editar tu propio perfil');
    }

    throw new ForbiddenException('No puedes editar este perfil');
  }

  requireEmpresaAsignada(actor: AuthUser): string {
    if (!actor.empresaId) {
      throw new ForbiddenException(
        'Debes tener una empresa asignada en tu perfil',
      );
    }
    return actor.empresaId;
  }

  ensureFound<T>(entity: T | null, message: string): T {
    if (!entity) {
      throw new NotFoundException(message);
    }
    return entity;
  }
}
