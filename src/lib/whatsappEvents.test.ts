import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackClickWhatsApp } from '@/utils/googleAnalytics';

const api = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/lib/apiClient', () => ({ apiClient: api }));

const visit = (url: string) => window.history.pushState({}, '', url);

describe('clics de WhatsApp', () => {
  beforeEach(() => {
    api.post.mockReset().mockResolvedValue({});
    window.sessionStorage.clear();
  });

  it('cada botón registra propiedad, página y utm, sin datos personales', () => {
    window.sessionStorage.setItem(
      'inicio_tracking_attribution',
      JSON.stringify({ utm_source: 'instagram', fbclid: 'abc', referrer: 'https://x.test' }),
    );
    visit('/propiedad/casa?email=ana@example.com');

    trackClickWhatsApp({ location: 'property_card', property_id: 7, property_title: 'Casa' });

    expect(api.post).toHaveBeenCalledWith(
      '/eventos/whatsapp',
      { property_id: 7, page: '/propiedad/casa', utm_source: 'instagram' },
      expect.objectContaining({ fetchOptions: { keepalive: true } }),
    );
    expect(Object.keys(api.post.mock.calls[0][1]).sort()).toEqual([
      'page', 'property_id', 'utm_campaign', 'utm_content', 'utm_medium', 'utm_source', 'utm_term',
    ]);
  });

  it('un doble toque cuenta una sola vez', () => {
    visit('/contacto');
    trackClickWhatsApp({ location: 'contact_hero' });
    trackClickWhatsApp({ location: 'contact_floating' });
    expect(api.post).toHaveBeenCalledTimes(1);
  });

  it('no registra nada en el admin y un fallo de red no se propaga', async () => {
    visit('/admin/leads');
    trackClickWhatsApp({ location: 'x' });
    expect(api.post).not.toHaveBeenCalled();

    visit('/nosotros');
    api.post.mockRejectedValue(new Error('offline'));
    expect(() => trackClickWhatsApp({ location: 'nosotros_floating' })).not.toThrow();
    await Promise.resolve();
  });
});
