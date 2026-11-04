import { useMutation, useQuery } from '@tanstack/react-query';
import { useFeatureInvalidation } from '../../shared/lib/query';
import { useAuth } from '../auth/AuthContext';
import { aiApi } from './api';
export function useAiStatusQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: [user?.id, 'ai', 'status'],
    queryFn: aiApi.status,
    enabled: Boolean(user),
  });
}
export function useAiMutations() {
  const invalidate = useFeatureInvalidation();
  return {
    leadSummary: useMutation({
      mutationFn: aiApi.leadSummary,
      onSuccess: () => invalidate('leads', 'dashboard'),
    }),
    generateEmail: useMutation({ mutationFn: aiApi.generateEmail }),
    salesInsights: useMutation({ mutationFn: aiApi.salesInsights }),
  };
}
