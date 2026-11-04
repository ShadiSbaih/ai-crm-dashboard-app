import type {
  AiStatus,
  EmailDraft,
  EmailInput,
  InsightsInput,
  LeadAnalysis,
  LeadReference,
  SalesInsights,
} from '@crm/contracts';
import { request } from '../../shared/lib/http';
export const aiApi = {
  status: () => request<AiStatus>({ url: '/ai/status' }),
  leadSummary: (data: LeadReference) =>
    request<LeadAnalysis>({ method: 'POST', url: '/ai/lead-summary', data }),
  generateEmail: (data: EmailInput) =>
    request<EmailDraft>({ method: 'POST', url: '/ai/generate-email', data }),
  salesInsights: (data: InsightsInput) =>
    request<SalesInsights>({ method: 'POST', url: '/ai/sales-insights', data }),
};
