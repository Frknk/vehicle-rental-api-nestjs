import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  AuthUser,
  JwtPayload,
} from 'src/common/interfaces/auth-user.interface';
import { PermisosService } from 'src/modules/api/permisos/permisos.service';
import { UsersService } from 'src/modules/api/users/users.service';
import { RolesEnum } from 'src/database/enums/roles.enum';
import { FleetScopeService } from 'src/modules/database/fleet-scope.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly usersService: UsersService,
    private readonly permisosService: PermisosService,
    private readonly fleetScope: FleetScopeService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') ?? 'fallback_dev_secret',
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.usersService.findByEmail(payload.email);

    if (!user || !user.esta_activo) {
      throw new UnauthorizedException('Sesión inválida');
    }

    const roleName = (user.role?.nombre ?? payload.role) as RolesEnum;
    const permissions =
      await this.permisosService.getCodigosByRoleName(roleName);
    const sucursalIds =
      roleName === RolesEnum.EMPLEADO
        ? await this.fleetScope.getSucursalIdsForEmpleado(user.id)
        : [];

    return {
      id: user.id,
      email: user.email,
      roleId: user.role?.id ?? payload.roleId,
      role: roleName,
      empresaId: user.perfil?.empresa?.id ?? payload.empresaId ?? null,
      sucursalId:
        sucursalIds[0] ??
        user.perfil?.sucursal?.id ??
        payload.sucursalId ??
        null,
      sucursalIds,
      permissions,
    };
  }
}
