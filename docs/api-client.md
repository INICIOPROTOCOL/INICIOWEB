# Consumo de API

## Cliente HTTP

`src/lib/apiClient.ts` exporta `apiClient`, una instancia Axios con `baseURL` = `VITE_API_URL` (fallback `http://localhost:3000/api`). Todo el admin la usa con rutas relativas (`apiClient.get('/tipos')`).

- Adjunta `Authorization: Bearer <access token de Supabase>` cuando hay sesión.
- `401`: un `refreshSession` (compartido entre requests simultáneas) y un reintento; si no alcanza, `signOut` local y redirección a `/admin/login`.
- `403`: toast "Tu usuario no tiene permisos de administrador".

Las páginas públicas todavía llaman Axios o `fetch` directo y definen su propio `API_URL`.

## Endpoints de propiedades observados

| Método | Ruta relativa | Consumidor |
|---|---|---|
| GET | `/propiedades` | Home, listado público, dashboard y admin |
| GET | `/propiedades?destacada=true&limit=3` | Home |
| GET | `/propiedades/slug/:slug` | Detalle público |
| GET | `/propiedades/:id` | Fallback de detalle público |
| POST | `/propiedades` | Alta admin |
| PUT | `/propiedades/:id` | Edición y asociación de imágenes |
| DELETE | `/propiedades/:id` | Eliminación admin |
| PATCH | `/propiedades/tokko/:tokko_id/destacada` | Toggle destacada admin |

## Catálogos usados por propiedades

- `GET /tipos`
- `GET /ubicaciones`
- `GET /ubicaciones/ciudades-unicas`
- `GET /caracteristicas`
- `GET /tipos-caracteristica`
- `GET /tipos-operacion`
- fallback admin: `GET /operaciones`
- `GET /usuarios/by-email?email=...`

## Formatos de respuesta asumidos

La mayoría de pantallas asume datos directos en `response.data`. Hay inconsistencias:

- `Properties.tsx` tolera array o un objeto con `properties`.
- `Dashboard.tsx` usa `res.data.data || []`.
- el admin de propiedades usa `propsRes.data || []`.

Antes de cambiar contratos, confirmar el formato real por endpoint.

## Errores y autenticación

- `useApiRequest` aporta loading, error amigable y dos reintentos por defecto en páginas públicas.
- El admin usa `try/catch` directo y toasts; muchos errores pierden detalle del backend.
- El backend exige token de admin en toda escritura, en `/usuarios/*`, `/tokko/*` y en los GET de `/contactos`; lo resuelve `apiClient`.

## Supabase directo

Solo Auth y Storage: `src/lib/uploadImage.ts` sube imágenes al bucket `propiedades-inmobiliaria` y devuelve URL pública.

## Regla para marketing/Drive

El frontend no debe invocar webhooks Make/Zapier ni APIs de Drive. Debe consumir estado y acciones expuestas por el backend. El contrato exacto debe definirse antes de implementar.

## Contenido institucional

`useSiteContent(key)` (`src/hooks/useSiteContent.ts`) lee `GET /contenido` con
react-query y siempre devuelve contenido utilizable: el de `src/content/defaults.ts`
mientras carga o si la API falla. Se edita en `/admin/contenido`; el formulario
sale de `src/content/sections.ts`, con los mismos limites que valida el backend.
Al agregar un campo: esquema y seed en el backend, y aca `types`, `defaults` y `sections`.
