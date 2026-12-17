# Propuesta UX — ficha inmobiliaria 2026

## Alcance y evidencia

La ruta real de detalle es `/propiedad/:slug`, declarada en `src/App.tsx`; acepta también un ID numérico por compatibilidad. El inventario y detalle se consumen únicamente por `GET` desde `VITE_API_URL`.

Las capturas solicitadas quedan referenciadas en `docs/ux/before/` y `docs/ux/after/`. En esta sesión no fue posible generarlas: el endpoint productivo configurado históricamente (`api.inicio-inmobiliaria.com`) no resuelve DNS y el entorno no tiene Playwright/navegador disponible. Se dejó issue para completar la evidencia visual con la URL de producción real.

## Problemas encontrados

| Impacto | Problema | Evidencia | Lote |
|---|---|---|---|
| Alto | En móvil la intención de contacto depende de encontrar el sidebar; el CTA debe acompañar el scroll. | La ficha ya tenía acciones laterales, pero no una jerarquía de CTA móvil verificable en captura. | 1 |
| Alto | El enlace compartido por WhatsApp recibe el HTML shell de la SPA, sin título, foto ni precio de la propiedad. | `vercel.json` reescribía todas las rutas a `/`. | 1 |
| Alto | La información clave estaba repartida entre precio, título y una grilla secundaria. | `PropertyDetail.tsx`, sección “Property Info”. | 1 |
| Medio | No había favoritos persistentes ni una recomendación contextual al final de la ficha. | No se encontró uso de `localStorage` ni sección de similares en la página pública. | 1 |
| Medio | El loading era un spinner centrado y generaba salto perceptual entre galería y contenido. | `PropertyDetail.tsx`, estado `loading`. | 1 |
| Medio | La galería usaba alturas fijas pero no declaraba `sizes`; la galería fullscreen no contemplaba video porque el contrato actual no expone un campo de video. | `imagenes_propiedad` es el único medio documentado. | 2 |
| Bajo | Mapa y dirección muestran ubicación exacta cuando existen coordenadas; para marketing público conviene comunicar “ubicación aproximada”. | `PropertyMap` y bloque de ubicación. | 2 |

## Cambios implementados — lote 1

1. **Conversión móvil / alto impacto, esfuerzo bajo:** barra fija con WhatsApp y “Agendar visita”; el mensaje incluye código (`tokko_id` o `id`) y URL de la ficha.
2. **Sharing / alto impacto, esfuerzo medio:** metadatos OG dinámicos y JSON-LD `RealEstateListing` en cliente; middleware Edge para crawlers de WhatsApp, Facebook, X y LinkedIn.
3. **Comprensión / alto impacto, esfuerzo bajo:** chips de operación, precio, m² cubiertos/totales, dormitorios, baños y cocheras; precio por m² cuando existe superficie.
4. **Retención / medio impacto, esfuerzo bajo:** favoritos en `localStorage`, share nativo con fallback al portapapeles y bloque de propiedades similares.
5. **Percepción / medio impacto, esfuerzo bajo:** skeleton con proporciones reservadas, `alt`, `loading="lazy"` y `sizes` en imágenes secundarias; se conserva la paleta y los componentes existentes.

## Backlog priorizado

| Prioridad | Cambio | Impacto / esfuerzo | Dependencia |
|---|---|---|---|
| UX-1 | Validar captura móvil real y ajustar barra CTA con datos de analytics. | Alto / bajo | URL productiva y Playwright |
| UX-2 | Exponer video Tokko en el contrato y sumar slide de video accesible. | Medio / medio | Backend/Tokko |
| UX-3 | Sustituir coordenadas exactas por centroide o radio de ubicación aproximada. | Alto / medio | Regla de negocio y backend |
| UX-4 | API de similares paginada y ordenada por cercanía/precio, evitando descargar todo el inventario. | Medio / medio | Endpoint backend |
| UX-5 | Optimización/CDN de imágenes responsive y formatos AVIF/WebP. | Alto / medio | Storage/CDN |
| UX-6 | Auditoría automatizada de contraste, foco, teclado y lector de pantalla. | Medio / bajo | Playwright/Axe |
| UX-7 | Code splitting de rutas públicas para reducir el bundle inicial. | Medio / medio | Medición Lighthouse |

