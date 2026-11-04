import type { LeadFilters, LeadInput, ReorderItem, UpdateLeadInput } from '@crm/contracts';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useFeatureInvalidation } from '../../shared/lib/query';
import { useAuth } from '../auth/AuthContext';
import { leadsApi } from './api';
export function useLeadsQuery(params: LeadFilters = {}) {
  const { user } = useAuth();
  const queryKey = [user?.id, 'leads', 'list', params] as const;
  return {
    ...useQuery({ queryKey, queryFn: () => leadsApi.list(params), enabled: Boolean(user) }),
    queryKey,
  };
}
export function useLeadMutations() {
  const invalidate = useFeatureInvalidation();
  const onSuccess = () => invalidate('leads', 'dashboard');
  return {
    create: useMutation({ mutationFn: (input: LeadInput) => leadsApi.create(input), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: UpdateLeadInput }) =>
        leadsApi.update(id, input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: leadsApi.remove, onSuccess }),
    reorder: useMutation({
      mutationFn: (updates: ReorderItem[]) => leadsApi.reorder(updates),
      onSuccess,
    }),
  };
}
