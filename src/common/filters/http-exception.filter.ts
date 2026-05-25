import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { createErrorResponse } from '../responses/error.response';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Ocurrió un error interno del servidor';
    let details: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;

      if (typeof res === 'object' && res !== null) {
        message = res.message || exception.message || 'Error en la petición';
        details = res.error || res.message || exception.message;
      } else {
        message = exception.message || 'Error en la petición';
        details = res;
      }
    } else {
      // Errores internos, fallos de TypeORM, base de datos, etc.
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Ocurrió un error interno del servidor';
      details = exception.message || String(exception);
    }

    const errorResponse = createErrorResponse(details, message, status);
    response.status(status).json(errorResponse);
  }
}
