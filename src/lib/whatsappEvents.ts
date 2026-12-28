// Registra cada clic en un botón de WhatsApp del sitio público. Sin datos
// personales y sin bloquear la apertura de wa.me.
import { apiClient } from '@/lib/apiClient';
import { buildLeadTrackingPayload } from '@/utils/trackingAttribution';

const DEDUPE_MS = 10_000;
const lastSent = new Map<string, number>();

export const registerWhatsappClick = (propertyId?: string | number) => {
  try {
    const page = window.location.pathname;
    if (page.startsWith('/admin')) return;

    const key = `${propertyId ?? ''}|${page}`;
    const now = Date.now();
    // Un doble toque no son dos consultas.
    if (now - (lastSent.get(key) ?? -DEDUPE_MS) < DEDUPE_MS) return;
    lastSent.set(key, now);

    const { utm_source, utm_medium, utm_campaign, utm_content, utm_term } = buildLeadTrackingPayload();
    void apiClient
      .post(
        '/eventos/whatsapp',
        { property_id: propertyId, page, utm_source, utm_medium, utm_campaign, utm_content, utm_term },
        // keepalive: el envío termina aunque el navegador pase a WhatsApp.
        { adapter: 'fetch', fetchOptions: { keepalive: true }, timeout: 8000 },
      )
      .catch(() => {});
  } catch {
    // El registro nunca puede impedir que se abra WhatsApp.
  }
};
