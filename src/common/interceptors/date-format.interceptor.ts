import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { formatPeruvianDateTime } from '../helpers/date-utils';

@Injectable()
export class DateFormatInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(map((data) => this.formatDates(data)));
  }

  private formatDates(value: unknown): unknown {
    if (value === null || value === undefined) return value;
    if (value instanceof Date) return formatPeruvianDateTime(value);
    if (Array.isArray(value)) return value.map((v) => this.formatDates(v));
    if (typeof value === 'object') {
      const formatted: Record<string, unknown> = {};
      for (const key of Object.keys(value)) {
        formatted[key] = this.formatDates(
          (value as Record<string, unknown>)[key],
        );
      }
      return formatted;
    }
    return value;
  }
}
