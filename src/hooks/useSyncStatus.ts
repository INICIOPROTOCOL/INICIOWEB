import { useQuery } from '@tanstack/react-query';
import { fetchSyncStatus } from '@/lib/adminApi';

export const SYNC_STATUS_KEY = ['admin', 'sync-status'] as const;

export const useSyncStatus = () =>
  useQuery({
    queryKey: SYNC_STATUS_KEY,
    queryFn: fetchSyncStatus,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    retry: 1,
  });
