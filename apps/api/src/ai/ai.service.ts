import type { User } from '@crm/contracts';
import { BadRequestException, Injectable } from '@nestjs/common';
import { pipelineStats } from '../analytics/analytics.service.js';
import { LeadService } from '../leads/lead.service.js';
import type { EmailDto, InsightsDto, LeadReferenceDto } from './ai.dto.js';
import { GeminiService } from './gemini.service.js';
@Injectable()
export class AiService {
  constructor(
    private readonly leads: LeadService,
    private readonly gemini: GeminiService,
  ) {}
  status() {
    return this.gemini.status();
  }
  private async resolve(owner: string, input: LeadReferenceDto) {
    if (input.leadId) return this.leads.get(owner, input.leadId);
    if (input.lead) return input.lead;
    throw new BadRequestException('Provide a leadId or an inline lead object');
  }
  async summary(owner: string, input: LeadReferenceDto) {
    const result = await this.gemini.generateLeadSummary(await this.resolve(owner, input));
    if (input.leadId) await this.leads.saveAnalysis(owner, input.leadId, result);
    return result;
  }
  async email(user: User, input: EmailDto) {
    return this.gemini.generateEmail({
      lead: await this.resolve(user.id, input),
      purpose: input.purpose,
      tone: input.tone,
      sender: user,
    });
  }
  async insights(owner: string, input: InsightsDto) {
    return this.gemini.generateSalesInsights(
      input.stats ?? pipelineStats(await this.leads.list(owner)),
    );
  }
}
