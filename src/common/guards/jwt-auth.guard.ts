import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      // Intentar decodificar el JWT si existe (auth opcional).
      // Si no hay token o es inválido, la petición sigue como anónimo (user = undefined).
      return this.tryOptionalAuth(context);
    }

    return super.canActivate(context);
  }

  /**
   * Auth opcional: si hay token válido lo inyecta en request.user,
   * si no hay token o es inválido simplemente continúa sin usuario.
   */
  private async tryOptionalAuth(context: ExecutionContext): Promise<boolean> {
    try {
      // Llama al guard normal; puede rechazar (401) si el token es inválido
      const result = await super.canActivate(context);
      return !!result;
    } catch {
      // Sin token o token inválido → permitir acceso como anónimo
      return true;
    }
  }

  // Sobrescribir handleRequest para NO lanzar error cuando es público

  handleRequest<TUser = any>(
    err: any,
    user: any,
    _info: any,
    context: ExecutionContext,
  ): TUser {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      // En rutas públicas nunca lanzar excepción; simplemente retornar el usuario (puede ser null)
      return user ?? null;
    }

    if (err || !user) {
      throw new UnauthorizedException(
        err?.message ?? 'Token inválido o expirado',
      );
    }

    return user;
  }
}
