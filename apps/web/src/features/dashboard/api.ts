import type { Overview } from '@crm/contracts';
import { request } from '../../shared/lib/http';
export const analyticsApi = { overview: () => request<Overview>({ url: '/analytics/overview' }) };
