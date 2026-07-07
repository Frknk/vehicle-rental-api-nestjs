import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { statfs } from 'node:fs/promises';
import { join } from 'path';

@Injectable()
export class DiskSpaceInterceptor implements NestInterceptor {
  async intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const uploadPath = join(process.cwd(), 'uploads');
    try {
      const stats = await statfs(uploadPath);
      const availableBytes = Number(stats.bavail * stats.bsize);
      const limitBytes = 100 * 1024 * 1024; // 100 MB

      if (availableBytes < limitBytes) {
        throw new ServiceUnavailableException(
          `Servidor con poco espacio en disco (${(availableBytes / 1024 / 1024).toFixed(2)} MB libres). Carga de archivos deshabilitada temporalmente.`,
        );
      }
    } catch (err) {
      if (err instanceof ServiceUnavailableException) {
        throw err;
      }
      console.warn('Advertencia al verificar el espacio en disco:', err);
    }

    return next.handle();
  }
}
