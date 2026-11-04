import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { analyticsApi } from './api';
export function useOverviewQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: [user?.id, 'dashboard'],
    queryFn: analyticsApi.overview,
    enabled: Boolean(user),
  });
}
