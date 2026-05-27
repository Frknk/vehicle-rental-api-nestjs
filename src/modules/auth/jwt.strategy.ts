import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthUser, JwtPayload } from 'src/common/interfaces/auth-user.interface';
import { PermisosService } from 'src/modules/permisos/permisos.service';
import { UsersService } from 'src/modules/users/users.service';
import { RolesEnum } from 'src/modules/roles/enum/roles.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

  constructor(
    private readonly usersService: UsersService,
    private readonly permisosService: PermisosService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'SUPER_SECRET',
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    const user = await this.usersService.findByEmail(payload.email);

    if (!user || !user.esta_activo) {
      throw new UnauthorizedException('Sesión inválida');
    }

    const roleName = (user.role?.nombre ?? payload.role) as RolesEnum;
    const permissions = await this.permisosService.getCodigosByRoleName(roleName);

    return {
      id: user.id,
      email: user.email,
      roleId: user.role?.id ?? payload.roleId,
      role: roleName,
      empresaId: user.perfil?.empresa?.id ?? payload.empresaId ?? null,
      sucursalId: user.perfil?.sucursal?.id ?? payload.sucursalId ?? null,
      permissions,
    };
  }
}
