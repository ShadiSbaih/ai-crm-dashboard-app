import type { User } from '@crm/contracts';
import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.js';
import { EmailDto, InsightsDto, LeadReferenceDto } from './ai.dto.js';
import { AiService } from './ai.service.js';
@Controller('ai')
export class AiController {
  constructor(private readonly service: AiService) {}
  @Get('status') status() {
    return { data: this.service.status() };
  }
  @Post('lead-summary') @HttpCode(200) async summary(
    @CurrentUser() user: User,
    @Body() input: LeadReferenceDto,
  ) {
    return { data: await this.service.summary(user.id, input) };
  }
  @Post('generate-email') @HttpCode(200) async email(
    @CurrentUser() user: User,
    @Body() input: EmailDto,
  ) {
    return { data: await this.service.email(user, input) };
  }
  @Post('sales-insights') @HttpCode(200) async insights(
    @CurrentUser() user: User,
    @Body() input: InsightsDto,
  ) {
    return { data: await this.service.insights(user.id, input) };
  }
}
