const crawlerPattern = /bot|crawler|spider|facebookexternalhit|whatsapp|twitterbot|linkedinbot|slackbot/i;

export default async function middleware(request: Request): Promise<Response> {
  const userAgent = request.headers.get('user-agent') || '';
  if (!crawlerPattern.test(userAgent)) return fetch(request);

  const slug = new URL(request.url).pathname.split('/').filter(Boolean).pop();
  if (!slug) return fetch(request);
  const apiUrl = process.env.VITE_API_URL || process.env.API_URL;
  if (!apiUrl) return fetch(request);

  try {
    const detailUrl = /^\d+$/.test(slug) ? `${apiUrl}/propiedades/${slug}` : `${apiUrl}/propiedades/slug/${slug}`;
    const response = await fetch(detailUrl, { headers: { Accept: 'application/json' } });
    if (!response.ok) return fetch(request);
    const property = await response.json();
    const price = property.operaciones_propiedad?.[0];
    const image = property.imagenes_propiedad?.[0]?.url_imagen || new URL('/logo_grande_fondo_azul.png', request.url).href;
    const title = property.titulo || 'Propiedad | Inicio Inmobiliaria';
    const description = `${price ? `${price.moneda} ${price.precio}` : 'Precio a consultar'} · ${property.ubicaciones?.ciudad || 'Córdoba'} · Inicio Inmobiliaria`;
    const escaped = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escaped(title)}</title><meta property="og:type" content="website"><meta property="og:title" content="${escaped(title)}"><meta property="og:description" content="${escaped(description)}"><meta property="og:image" content="${escaped(image)}"><meta property="og:url" content="${escaped(request.url)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escaped(title)}"><meta name="twitter:description" content="${escaped(description)}"><meta name="twitter:image" content="${escaped(image)}"></head><body><h1>${escaped(title)}</h1></body></html>`;
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, s-maxage=300' } });
  } catch {
    return fetch(request);
  }
}

export const config = { matcher: ['/propiedad/:path*'] };
