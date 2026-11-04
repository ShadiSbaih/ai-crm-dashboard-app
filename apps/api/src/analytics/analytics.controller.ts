import type { User } from '@crm/contracts';
import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.js';
import { AnalyticsService } from './analytics.service.js';
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}
  @Get('overview') async overview(@CurrentUser() user: User) {
    return { data: await this.service.overview(user.id) };
  }
}
