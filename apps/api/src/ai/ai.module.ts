import { Module } from '@nestjs/common';
import { LeadModule } from '../leads/lead.module.js';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { GeminiService } from './gemini.service.js';
@Module({
  imports: [LeadModule],
  controllers: [AiController],
  providers: [AiService, GeminiService],
})
export class AiModule {}
