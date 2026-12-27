import { createContext, useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import { DEFAULT_CONTENT } from '@/content/defaults';
import type { SectionKey, SiteContent } from '@/content/types';

export const SITE_CONTENT_QUERY_KEY = ['site-content'];

// La vista previa del panel reemplaza secciones con el borrador sin publicar.
export const SiteContentOverride = createContext<Partial<SiteContent>>({});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Campo por campo: lo que falte o venga con otro tipo se toma del respaldo.
export function mergeContent<K extends SectionKey>(key: K, remote: unknown): SiteContent[K] {
  const fallback = DEFAULT_CONTENT[key] as Record<string, unknown>;
  if (!isRecord(remote)) return fallback as SiteContent[K];
  const merged: Record<string, unknown> = {};
  for (const [field, base] of Object.entries(fallback)) {
    const value = remote[field];
    let valid: boolean;
    if (Array.isArray(base)) valid = Array.isArray(value) && value.every(isRecord);
    else if (base === null) valid = value === null || typeof value === 'number';
    else valid = typeof value === typeof base;
    merged[field] = valid ? value : base;
  }
  return merged as SiteContent[K];
}

const fetchSiteContent = async (): Promise<Record<string, unknown>> => {
  const { data } = await apiClient.get('/contenido', { timeout: 10000 });
  return isRecord(data?.sections) ? data.sections : {};
};

// Devuelve siempre contenido utilizable: respaldo mientras carga o si la API falla.
export function useSiteContent<K extends SectionKey>(key: K): SiteContent[K] {
  const override = useContext(SiteContentOverride)[key] as SiteContent[K] | undefined;
  const { data } = useQuery({
    queryKey: SITE_CONTENT_QUERY_KEY,
    queryFn: fetchSiteContent,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
  const remote = data?.[key];
  const merged = useMemo(() => mergeContent(key, remote), [key, remote]);
  return override ?? merged;
}
