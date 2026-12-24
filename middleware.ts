// Solo bots de vista previa de enlaces. Los buscadores (Googlebot, etc.) reciben la SPA.
const previewBotPattern = /facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|slackbot|telegrambot|discordbot/i;

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Devolver undefined hace que Vercel siga con la request normal (rewrite a la SPA).
export default async function middleware(request: Request): Promise<Response | undefined> {
  if (!previewBotPattern.test(request.headers.get('user-agent') || '')) return;

  const slug = new URL(request.url).pathname.split('/').filter(Boolean)[1];
  const apiUrl = process.env.VITE_API_URL || process.env.API_URL;
  if (!slug || !apiUrl) return;

  try {
    const path = /^\d+$/.test(slug) ? slug : `slug/${slug}`;
    const response = await fetch(`${apiUrl}/propiedades/${path}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) return;
    const property = await response.json();

    const operation = property.operaciones_propiedad?.[0];
    const images = property.imagenes_propiedad ?? [];
    const image =
      (images.find((item: { es_principal?: boolean }) => item.es_principal) ?? images[0])?.url_imagen ||
      new URL('/logo_grande_fondo_azul.png', request.url).href;
    const price = operation
      ? `${operation.moneda} ${Number(operation.precio).toLocaleString('es-AR')}`
      : 'Precio a consultar';
    const title = escapeHtml(property.titulo || 'Propiedad | Inicio Inmobiliaria');
    const description = escapeHtml(`${price} · ${property.ubicaciones?.ciudad || 'Córdoba'} · Inicio Inmobiliaria`);
    const imageUrl = escapeHtml(image);

    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${title}</title><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${imageUrl}"><meta property="og:url" content="${escapeHtml(request.url)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${imageUrl}"></head><body><h1>${title}</h1></body></html>`;

    return new Response(html, {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, s-maxage=300', vary: 'User-Agent' },
    });
  } catch {
    return;
  }
}

export const config = { matcher: ['/propiedad/:path*'] };
