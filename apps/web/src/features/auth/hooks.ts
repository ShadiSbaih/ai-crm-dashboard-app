import { useMutation } from '@tanstack/react-query';
import { useFeatureInvalidation } from '../../shared/lib/query';
import { authApi } from './api';
export function useProfileMutations() {
  const invalidate = useFeatureInvalidation();
  return {
    updateProfile: useMutation({
      mutationFn: authApi.updateProfile,
      onSuccess: () => invalidate('auth'),
    }),
  };
}
