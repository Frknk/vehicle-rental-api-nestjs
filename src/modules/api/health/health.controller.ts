import { Controller, Get } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  TypeOrmHealthIndicator,
  DiskHealthIndicator,
} from '@nestjs/terminus';
import { Public } from '../../../common/decorators/public.decorator';
import { sendSlackNotification } from '../../../common/helpers/slack-notifier';

@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private disk: DiskHealthIndicator,
  ) {}

  @Get()
  @Public()
  @HealthCheck()
  async check() {
    try {
      const result = await this.health.check([
        () => this.db.pingCheck('database', { timeout: 3000 }),
        () =>
          this.disk.checkStorage('storage', {
            path: '/',
            thresholdPercent: 0.95, // Fail if disk usage exceeds 95%
          }),
      ]);
      return result;
    } catch (error) {
      await sendSlackNotification(`⚠️ Alerta de salud del sistema (Health Check falló)`, {
        Mensaje: error.message,
        Detalles: error.response ? JSON.stringify(error.response) : 'No disponible',
      });
      throw error;
    }
  }
}
