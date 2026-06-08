# Arquitectura del frontend

## Stack observado

- React 18, TypeScript y Vite 5.
- React Router 6 para rutas.
- Axios y `fetch` para HTTP.
- TanStack Query instalado y `QueryClientProvider` montado, aunque las pantallas inspeccionadas manejan estado y requests manualmente.
- Tailwind CSS, Radix UI y componentes shadcn-like en `src/components/ui`.
- Supabase JS para Auth admin, Storage de imágenes y servicios directos heredados.
- Meta Pixel y GA4 en utilidades propias.
- Deploy preparado para Vercel mediante `vercel.json`.

## Entrada y providers

`src/main.tsx` monta `App` e inicializa Meta Pixel. `src/App.tsx` monta providers de TanStack Query, tooltip, toast, router, autenticación y tracking.

## Rutas activas

| Ruta | Componente |
|---|---|
| `/` | `src/pages/Home.tsx` |
| `/propiedades` | `src/pages/Properties.tsx` |
| `/propiedad/:slug` | `src/pages/PropertyDetail.tsx` |
| `/nuestros-servicios` | `src/pages/NuestrosServicios.tsx` |
| `/nosotros` | `src/pages/Nosotros.tsx` |
| `/contacto` | `src/pages/Contact.tsx` |
| `/admin/login` | `src/pages/admin/Login.tsx` |
| `/admin` | `src/pages/admin/index.tsx` |
| `/admin/dashboard` | `src/pages/admin/Dashboard.tsx` |
| `/admin/propiedades` | `src/pages/admin/Propiedades.tsx` |
| `/admin/tipos` | `src/pages/admin/TiposPropiedad.tsx` |
| `/admin/tipos-operacion` | `src/pages/admin/TiposOperacion.tsx` |
| `/admin/ubicaciones` | `src/pages/admin/Ubicaciones.tsx` |
| `/admin/caracteristicas` | `src/pages/admin/Caracteristicas.tsx` |

Las rutas públicas usan `Navbar` y `Footer`. Las rutas admin pasan por `ProtectedRoute` y `AdminLayout`.

## Organización

- `src/pages`: páginas públicas.
- `src/pages/admin`: páginas del CMS.
- `src/components`: componentes de negocio públicos.
- `src/components/admin`: layout, protección y toast admin.
- `src/components/ui`: primitives visuales.
- `src/hooks`: hooks de requests, scroll, toast y refresh.
- `src/contexts`: contexto de autenticación.
- `src/lib`: cliente Supabase y upload de imágenes.
- `src/services`: servicios directos a Supabase; no se encontraron imports activos de `supabaseService.ts`.
- `src/utils`: analytics, Pixel, atribución y formato.

## Estado y datos

No se observó store global. La mayor parte del estado vive en `useState` dentro de cada página. El admin de propiedades guarda una copia del listado en `localStorage` bajo `admin_propiedades`; el listado público escribe `propiedades`, pero no lo usa como fallback.

No existe cliente HTTP centralizado. Cada módulo define `API_URL` y llama Axios/fetch directamente.

## Documentación existente

- `AGENTS.md`: reglas generales vigentes.
- `ENDPOINTS_FRONTEND.md`: contrato público de listado/detalle; contiene notas históricas que deben verificarse.
- `docs/README_CMS.md`: visión general del CMS, parcialmente desactualizada.
- `docs/BACKEND_ROUTES_REQUIRED.md`: requerimientos históricos, no contrato definitivo.
- `docs/prisma_schema_propiedad.md`: snapshot histórico del schema, no fuente de verdad del backend actual.
