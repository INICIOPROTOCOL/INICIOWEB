import { useQuery } from '@tanstack/react-query';
import { fetchAdminStats } from '@/lib/adminApi';

export const ADMIN_STATS_KEY = ['admin', 'stats'] as const;

export const useAdminStats = () =>
  useQuery({
    queryKey: ADMIN_STATS_KEY,
    queryFn: fetchAdminStats,
    staleTime: 30_000,
    retry: 1,
  });
