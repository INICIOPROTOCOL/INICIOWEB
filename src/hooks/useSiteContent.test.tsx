import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { DEFAULT_CONTENT } from '@/content/defaults';
import { isBannerVisible } from '@/content/banner';
import { useSiteContent } from './useSiteContent';

const get = vi.hoisted(() => vi.fn());
vi.mock('@/lib/apiClient', () => ({ apiClient: { get } }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retryDelay: 1 } } })}>
    {children}
  </QueryClientProvider>
);

afterEach(() => {
  cleanup();
  get.mockReset();
});

describe('useSiteContent', () => {
  it('devuelve el respaldo mientras carga y lo publicado al responder', async () => {
    get.mockResolvedValue({ data: { sections: { 'home.destacados': { title: 'Nuevo', subtitle: '' } } } });
    const { result } = renderHook(() => useSiteContent('home.destacados'), { wrapper });
    expect(result.current).toEqual(DEFAULT_CONTENT['home.destacados']);
    await waitFor(() => expect(result.current.title).toBe('Nuevo'));
    expect(get).toHaveBeenCalledWith('/contenido', expect.anything());
  });

  it('si la API falla se queda con el respaldo', async () => {
    get.mockRejectedValue(new Error('sin red'));
    const { result } = renderHook(() => useSiteContent('contacto'), { wrapper });
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
    expect(result.current).toEqual(DEFAULT_CONTENT.contacto);
  });

  it('ignora campos con forma inesperada', async () => {
    get.mockResolvedValue({ data: { sections: { 'home.servicios': { items: 'x' }, contacto: { phone: 1, email: 'a@b.com' } } } });
    const { result } = renderHook(
      () => ({ services: useSiteContent('home.servicios'), contact: useSiteContent('contacto') }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.contact.email).toBe('a@b.com'));
    expect(result.current.contact.phone).toBe(DEFAULT_CONTENT.contacto.phone);
    expect(result.current.services.items).toEqual(DEFAULT_CONTENT['home.servicios'].items);
  });
});

describe('isBannerVisible', () => {
  const banner = { text: 'Aviso', link: '', active: true, startsAt: '2026-03-01', endsAt: '2026-03-02' };

  it('respeta las fechas en horario de Argentina', () => {
    // 02:00 UTC del 3/3 todavia es 2/3 en Argentina.
    expect(isBannerVisible(banner, new Date('2026-03-03T02:00:00Z'))).toBe(true);
    expect(isBannerVisible(banner, new Date('2026-03-03T04:00:00Z'))).toBe(false);
    expect(isBannerVisible(banner, new Date('2026-02-28T12:00:00Z'))).toBe(false);
    expect(isBannerVisible({ ...banner, active: false }, new Date('2026-03-01T12:00:00Z'))).toBe(false);
  });
});
