import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { Property } from '@/types/property';

declare global {
  interface Window {
    __propiedades?: Promise<unknown>;
  }
}

const list = (data: unknown): Property[] | null => {
  const items = Array.isArray(data) ? data : (data as { properties?: unknown } | null)?.properties;
  return Array.isArray(items) ? items : null;
};

// El pedido que ya arranco index.html se usa una sola vez; si fallo, se pide de nuevo.
async function fetchProperties(): Promise<Property[]> {
  const early = window.__propiedades;
  window.__propiedades = undefined;
  const preloaded = early && list(await early);
  if (preloaded) return preloaded;
  const { data } = await apiClient.get('/propiedades', { timeout: 20000 });
  return list(data) ?? [];
}

export function useProperties() {
  return useQuery({
    queryKey: ['properties'],
    queryFn: fetchProperties,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
