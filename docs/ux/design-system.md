# Sistema de diseño del sitio público

Tailwind + shadcn, sin librerías nuevas. Los tokens están en `tailwind.config.ts`; el panel `/admin` no cambia.

## Color

| Token | Valor | Uso |
|---|---|---|
| `brand-navy` | `#022550` | Color de marca: header, títulos, botones secundarios |
| `brand-navy-900` / `-700` / `-100` / `-50` | `#011a3a` / `#0a3670` / `#dde6f2` / `#f0f4fa` | Footer, degradados, fondos suaves |
| `brand-orange` | `#ec520b` | Color de marca: acentos, bordes, íconos grandes, logo. **No para texto chico** |
| `brand-orange-600` / `-700` | `#c24106` / `#9f3605` | Botón principal (texto blanco) y su hover; texto naranja sobre claro |
| `brand-orange-300` | `#ff9a5c` | Texto naranja sobre navy |
| `brand-orange-50` | `#fff4ed` | Fondo cálido |
| `ink` / `ink-muted` | `#1a2333` / `#4b5567` | Texto |
| `whatsapp` | `#0f7a37` | Botones de WhatsApp |

Los pares texto/fondo cumplen WCAG AA (4.5:1) y se verifican en `src/design/contrast.test.ts`. Un par nuevo se agrega ahí.

La tarjeta de propiedad (`PropertyCard`) todavía usa `#ec520b` con texto blanco; la mantiene `feat/ux-ficha-1`.

## Tipografía

Poppins 600/700 para títulos (`font-poppins`), Montserrat 400–700 para el resto (`font-site`, puesto en el layout público). Fuentes propias en `public/fonts`, precargadas en `index.html`, con fuente de respaldo ajustada para que no salte el texto.

| Token | Tamaño (móvil → escritorio) | Uso |
|---|---|---|
| `text-display` | 36 → 60 px | Título de portada |
| `text-h1` | 30 → 48 px | Título de página |
| `text-h2` | 24 → 36 px | Título de sección |
| `text-h3` | 18 px | Tarjetas |
| `text-lead` | 16 → 18 px | Bajadas |
| `text-eyebrow` | 12 px, mayúsculas | Antetítulo |

## Espacio, formas y sombras

- `py-section` (48 → 96 px) entre secciones, `px-gutter` (16 → 32 px) a los costados.
- `h-header` 64 px; `min-h-touch` / `w-touch` 44 px para todo lo que se toca.
- `rounded-card` 16 px, `rounded-control` 10 px, `rounded-full` solo para chips y botones flotantes.
- `shadow-card` (reposo), `shadow-raised` (hover, menús), `shadow-overlay` (buscador sobre foto).

## Componentes (`src/components/layout`)

```tsx
<Section tone="white | muted | tint | navy" width="default | medium | narrow">
  <Heading eyebrow="…" title="…" subtitle="…" />
</Section>
```

| Componente | Para qué |
|---|---|
| `Container` | Ancho máximo y márgenes laterales |
| `Section` | Franja vertical con fondo y espaciado |
| `Heading` | Antetítulo, título (`h1`/`h2`) y bajada |
| `PageHero` | Encabezado de páginas interiores |
| `WhatsAppButton` | Enlace a WhatsApp del CMS con su evento de analítica |
| `FloatingActions` | WhatsApp flotante y volver arriba (no aparece en la ficha) |
| `PageLoader`, `PageErrorBoundary` | Estados de carga y error de página |

Formularios y filtros usan `<select>` e `<input>` nativos (`CONTROL_CLASS`).

## Contenido

Los textos e imágenes del inicio salen de `useSiteContent`. `home.titulos`, `home.porque` y `home.cta` son nuevos: el backend todavía no los publica, así que se ve el respaldo de `src/content/defaults.ts` y no aparecen en `/admin/contenido`.

Testimonios y preguntas frecuentes no se muestran mientras estén vacíos.

## Imágenes

`public/img/hero-{640,1024,1600}.webp` y `familia-{640,1280}.webp`, con `srcset` y `sizes`. Las fotos subidas desde el CMS y las de Tokko se sirven tal cual llegan.
