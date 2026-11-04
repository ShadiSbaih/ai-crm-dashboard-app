import type { Lead, LeadFilters, LeadInput, ReorderItem, UpdateLeadInput } from '@crm/contracts';
import { list, remove, request } from '../../shared/lib/http';
export const leadsApi = {
  list: (params?: LeadFilters) => list<Lead>('/leads', params),
  get: (id: string) => request<Lead>({ url: `/leads/${id}` }),
  create: (data: LeadInput) => request<Lead>({ method: 'POST', url: '/leads', data }),
  update: (id: string, data: UpdateLeadInput) =>
    request<Lead>({ method: 'PATCH', url: `/leads/${id}`, data }),
  remove: (id: string) => remove(`/leads/${id}`),
  reorder: (updates: ReorderItem[]) =>
    request<null>({ method: 'PATCH', url: '/leads/reorder', data: { updates } }),
};
