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
      const msg = exception?.message || String(exception);

      // Errores de TypeORM / Base de Datos (Especialmente SQL Server)
      if (
        msg.includes('UNIQUE KEY constraint') ||
        msg.includes('Cannot insert duplicate key') ||
        exception.code === 'ER_DUP_ENTRY' ||
        exception.code === '23505'
      ) {
        status = HttpStatus.BAD_REQUEST;
        message =
          'Ya existe un registro con esos datos únicos (Ej. email, RUC o documento duplicado)';
        details = 'Violación de restricción única en base de datos';
      } else if (
        msg.includes('REFERENCE constraint') ||
        msg.includes('foreign key constraint') ||
        exception.code === 'ER_NO_REFERENCED_ROW' ||
        exception.code === '23503'
      ) {
        status = HttpStatus.BAD_REQUEST;
        message =
          'Operación denegada porque hay registros dependientes o referenciados que no existen';
        details = 'Violación de llave foránea en base de datos';
      } else if (
        msg.includes('truncated') ||
        msg.includes('out of range') ||
        msg.includes('invalid input syntax') ||
        msg.includes('Incorrect syntax')
      ) {
        status = HttpStatus.BAD_REQUEST;
        message =
          'Los datos exceden el límite permitido o tienen un tipo incorrecto para la base de datos';
        details = 'Error de formato en base de datos';
      } else {
        // Errores internos, fallos de TypeORM, base de datos no mapeados, etc.
        status = HttpStatus.INTERNAL_SERVER_ERROR;
        message = 'Ocurrió un error interno del servidor';
        details = msg;
      }
    }

    const errorResponse = createErrorResponse(details, message, status);
    response.status(status).json(errorResponse);
  }
}
