import { useQuery } from '@tanstack/react-query';
import { statsApi } from '../api/statsApi';
import { useAppSelector } from '../store/store';

export function useStats() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const statsQuery = useQuery({
    queryKey: ['stats'],
    queryFn: statsApi.getStats,
    enabled: isAuthenticated,
  });

  return {
    ...statsQuery,
    stats: statsQuery.data,
  };
}
