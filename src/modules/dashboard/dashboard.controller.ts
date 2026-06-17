import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { createSuccessResponse } from 'src/common/responses/success.response';
import type { AuthUser } from 'src/common/interfaces/auth-user.interface';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getStats(@CurrentUser() user: AuthUser) {
    const data = await this.dashboardService.getStats(user);
    return createSuccessResponse(data, 'Estadísticas del dashboard');
  }
}
