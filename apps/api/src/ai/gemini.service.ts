import type {
  EmailDraft,
  InlineLead,
  LeadAnalysis,
  PipelineStats,
  SalesInsights,
  User,
} from '@crm/contracts';
import type { Schema } from '@google/genai';
import { GoogleGenAI, Type } from '@google/genai';
import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
const object = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object';
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
const score = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
const isLeadAnalysis = (value: unknown): value is LeadAnalysis =>
  object(value) &&
  typeof value.summary === 'string' &&
  score(value.riskScore) &&
  ['Low', 'Medium', 'High'].includes(String(value.suggestedPriority)) &&
  typeof value.nextBestAction === 'string';
const isEmailDraft = (value: unknown): value is EmailDraft =>
  object(value) && typeof value.subject === 'string' && typeof value.body === 'string';
const isSalesInsights = (value: unknown): value is SalesInsights =>
  object(value) &&
  typeof value.headline === 'string' &&
  strings(value.insights) &&
  strings(value.recommendations) &&
  score(value.healthScore);
@Injectable()
export class GeminiService {
  private client?: GoogleGenAI;
  constructor(private readonly config: ConfigService) {}
  status() {
    return {
      configured: Boolean(this.config.get<string>('GEMINI_API_KEY')),
      model: this.config.get<string>('GEMINI_MODEL') || 'gemini-2.5-flash',
    };
  }
  private async generateJSON<T>(
    prompt: string,
    schema: Schema,
    validate: (value: unknown) => value is T,
  ): Promise<T> {
    const apiKey = this.config.get<string>('GEMINI_API_KEY');
    if (!apiKey)
      throw new ServiceUnavailableException(
        'Gemini API key is not configured. Add GEMINI_API_KEY to the API .env file.',
      );
    this.client ??= new GoogleGenAI({ apiKey });
    try {
      const response = await this.client.models.generateContent({
        model: this.status().model,
        contents: prompt,
        config: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.6 },
      });
      const result: unknown = JSON.parse(response.text ?? '');
      if (!validate(result)) throw new Error('Invalid AI response');
      return result;
    } catch {
      throw new BadGatewayException('AI request failed. Please try again in a moment.');
    }
  }
  async generateLeadSummary(lead: InlineLead): Promise<LeadAnalysis> {
    const prompt = `You are an expert B2B sales analyst for a CRM called TTP CRM.
Analyse the following sales lead and produce a concise assessment.

Lead details:
- Name: ${lead.name || 'N/A'}
- Company: ${lead.company || 'N/A'}
- Email: ${lead.email || 'N/A'}
- Current pipeline stage: ${lead.status || 'New'}
- Potential deal value: $${lead.value || 0}
- Source: ${lead.source || 'Unknown'}
- Notes: ${lead.notes || 'None'}

Return JSON only.`;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        summary: {
          type: Type.STRING,
          description: '2-3 sentence executive summary of the lead',
        },
        riskScore: {
          type: Type.INTEGER,
          description: 'Risk of losing this deal, 0 (safe) to 100 (high risk)',
        },
        suggestedPriority: {
          type: Type.STRING,
          enum: ['Low', 'Medium', 'High'],
        },
        nextBestAction: {
          type: Type.STRING,
          description: 'One concrete recommended next step',
        },
      },
      required: ['summary', 'riskScore', 'suggestedPriority', 'nextBestAction'],
    };

    return this.generateJSON(prompt, schema, isLeadAnalysis);
  }

  async generateEmail({
    lead,
    purpose,
    tone,
    sender,
  }: {
    lead: InlineLead;
    purpose?: string;
    tone?: string;
    sender: Pick<User, 'name' | 'company'>;
  }): Promise<EmailDraft> {
    const prompt = `You are a senior sales rep writing on behalf of ${
      sender?.name || 'our team'
    }${sender?.company ? ` at ${sender.company}` : ''}.

Write a professional sales email.
Purpose: ${purpose || 'follow-up'}
Desired tone: ${tone || 'friendly and professional'}

Recipient (lead) details:
- Name: ${lead?.name || 'there'}
- Company: ${lead?.company || 'N/A'}
- Pipeline stage: ${lead?.status || 'New'}
- Context / notes: ${lead?.notes || 'None'}

Return JSON only with a compelling subject line and a complete email body.
Use line breaks (\\n) in the body. Keep it under 180 words. Sign off as ${
      sender?.name || 'the TTP CRM team'
    }.`;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        subject: { type: Type.STRING },
        body: { type: Type.STRING },
      },
      required: ['subject', 'body'],
    };

    return this.generateJSON(prompt, schema, isEmailDraft);
  }

  async generateSalesInsights(pipelineStats: PipelineStats): Promise<SalesInsights> {
    const prompt = `You are a revenue-operations advisor. Given this snapshot of a sales pipeline, identify what is working, what is at risk, and concrete actions to improve conversion.

Pipeline snapshot (JSON):
${JSON.stringify(pipelineStats, null, 2)}

Return JSON only.`;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        headline: {
          type: Type.STRING,
          description: 'One-sentence summary of pipeline health',
        },
        insights: {
          type: Type.ARRAY,
          description: '3-5 specific, data-driven observations',
          items: { type: Type.STRING },
        },
        recommendations: {
          type: Type.ARRAY,
          description: '3-5 prioritized, actionable recommendations',
          items: { type: Type.STRING },
        },
        healthScore: {
          type: Type.INTEGER,
          description: 'Overall pipeline health, 0-100',
        },
      },
      required: ['headline', 'insights', 'recommendations', 'healthScore'],
    };

    return this.generateJSON(prompt, schema, isSalesInsights);
  }
}
