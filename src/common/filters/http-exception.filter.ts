import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { createErrorResponse } from '../responses/error.response';
import { OptimisticLockVersionMismatchError } from 'typeorm';
import * as Sentry from '@sentry/nestjs';
import { sendSlackNotification } from '../helpers/slack-notifier';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Ocurrió un error interno del servidor';
    let details: string | string[] | null = null;
    let fields: Record<string, string> | null = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res: unknown = exception.getResponse();

      if (res !== null && typeof res === 'object' && 'message' in res) {
        const resMessage = res.message;
        details = Array.isArray(resMessage) ? resMessage : [String(resMessage)];
        message = 'Error en la petición';

        if (Array.isArray(resMessage) && status === HttpStatus.BAD_REQUEST) {
          const errorMessages: string[] = [];
          fields = {};

          for (const msg of resMessage) {
            if (
              msg !== null &&
              typeof msg === 'object' &&
              'property' in msg &&
              'constraints' in msg
            ) {
              const constraints = (
                msg as { constraints: Record<string, string> }
              ).constraints;
              const values = Object.values(constraints);
              if (values.length > 0) {
                const prop = (msg as { property: string }).property;
                fields[prop] = values[0];
                errorMessages.push(values[0]);
              }
            } else if (typeof msg === 'string') {
              errorMessages.push(msg);
            }
          }

          if (Object.keys(fields).length === 0) fields = null;
          if (errorMessages.length > 0) {
            message = errorMessages.join(' | ');
            details = errorMessages;
          }
        } else if (typeof resMessage === 'string') {
          message = resMessage;
        }
      } else if (typeof res === 'string') {
        message = res;
        details = res;
      } else {
        message = exception.message || 'Error en la petición';
        details = typeof res === 'string' ? res : JSON.stringify(res);
      }
    } else {
      const err = exception as Record<string, unknown> | null;
      const msg =
        typeof err?.message === 'string' ? err.message : String(exception);
      const code = err?.code;

      if (
        typeof msg === 'string' &&
        (msg.includes('UNIQUE KEY constraint') ||
          msg.includes('Cannot insert duplicate key') ||
          code === 'ER_DUP_ENTRY' ||
          code === '23505')
      ) {
        status = HttpStatus.BAD_REQUEST;
        message =
          'Ya existe un registro con esos datos únicos (Ej. email, RUC o documento duplicado)';
        details = 'Violación de restricción única en base de datos';
      } else if (
        typeof msg === 'string' &&
        (msg.includes('REFERENCE constraint') ||
          msg.includes('foreign key constraint') ||
          code === 'ER_NO_REFERENCED_ROW' ||
          code === '23503')
      ) {
        status = HttpStatus.BAD_REQUEST;
        message =
          'Operación denegada porque hay registros dependientes o referenciados que no existen';
        details = 'Violación de llave foránea en base de datos';
      } else if (
        typeof msg === 'string' &&
        (msg.includes('truncated') ||
          msg.includes('out of range') ||
          msg.includes('invalid input syntax') ||
          msg.includes('Incorrect syntax'))
      ) {
        status = HttpStatus.BAD_REQUEST;
        message =
          'Los datos exceden el límite permitido o tienen un tipo incorrecto para la base de datos';
        details = 'Error de formato en base de datos';
      } else {
        status = HttpStatus.INTERNAL_SERVER_ERROR;
        message = 'Ocurrió un error interno del servidor';
        details = msg;
      }
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      // 1. Report to Sentry
      Sentry.captureException(exception);

      // 2. Report to Slack
      sendSlackNotification(message, {
        Status: status,
        Details: typeof details === 'object' ? JSON.stringify(details) : details,
        Message: exception instanceof Error ? exception.message : String(exception),
        Stack: exception instanceof Error ? exception.stack : undefined,
      });
    }

    const errorResponse = createErrorResponse(details, message, status, fields);
    response.status(status).json(errorResponse);
  }
}
