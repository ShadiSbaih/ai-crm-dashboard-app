import type { ContactFilters, ContactInput, UpdateContactInput } from '@crm/contracts';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useFeatureInvalidation } from '../../shared/lib/query';
import { useAuth } from '../auth/AuthContext';
import { contactsApi } from './api';
export function useContactsQuery(params: ContactFilters = {}) {
  const { user } = useAuth();
  const queryKey = [user?.id, 'contacts', 'list', params] as const;
  return {
    ...useQuery({ queryKey, queryFn: () => contactsApi.list(params), enabled: Boolean(user) }),
    queryKey,
  };
}
export function useContactMutations() {
  const invalidate = useFeatureInvalidation();
  const onSuccess = () => invalidate('contacts', 'dashboard');
  return {
    create: useMutation({
      mutationFn: (input: ContactInput) => contactsApi.create(input),
      onSuccess,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: UpdateContactInput }) =>
        contactsApi.update(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: contactsApi.remove, onSuccess }),
  };
}
