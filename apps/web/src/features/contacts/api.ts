import type { Contact, ContactFilters, ContactInput, UpdateContactInput } from '@crm/contracts';
import { list, remove, request } from '../../shared/lib/http';
export const contactsApi = {
  list: (params?: ContactFilters) => list<Contact>('/contacts', params),
  get: (id: string) => request<Contact>({ url: `/contacts/${id}` }),
  create: (data: ContactInput) => request<Contact>({ method: 'POST', url: '/contacts', data }),
  update: (id: string, data: UpdateContactInput) =>
    request<Contact>({ method: 'PATCH', url: `/contacts/${id}`, data }),
  remove: (id: string) => remove(`/contacts/${id}`),
};
