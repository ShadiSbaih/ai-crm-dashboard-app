import { Module } from '@nestjs/common';
import { ContactModule } from '../contacts/contact.module.js';
import { LeadModule } from '../leads/lead.module.js';
import { TaskModule } from '../tasks/task.module.js';
import { AnalyticsController } from './analytics.controller.js';
import { AnalyticsService } from './analytics.service.js';
@Module({
  imports: [LeadModule, ContactModule, TaskModule],
  providers: [AnalyticsService],
  controllers: [AnalyticsController],
})
export class AnalyticsModule {}
