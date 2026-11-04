import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../features/auth/AuthContext';

export function useFeatureInvalidation() {
  const client = useQueryClient();
  const { user } = useAuth();
  return async (...features: string[]) => {
    await Promise.all(
      features.map((feature) => client.invalidateQueries({ queryKey: [user?.id, feature] })),
    );
  };
}
