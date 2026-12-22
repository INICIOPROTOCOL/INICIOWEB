# Consumo de API

## Base URL y patrón

El patrón dominante es:

```ts
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
```

Cada página construye URLs y llama Axios o `fetch` directamente. No existe instancia Axios común, interceptores, tipado compartido ni normalización global de respuestas.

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
- Las rutas admin están protegidas visualmente por Supabase Auth, pero las llamadas Axios/fetch observadas no adjuntan token de sesión. Confirmar protección efectiva del backend.

## Supabase directo

- `src/lib/uploadImage.ts` sube imágenes al bucket `propiedades-inmobiliaria` y devuelve URL pública.
- `src/services/supabaseService.ts` contiene CRUD directo a tablas, pero no se encontraron imports activos. Tratarlo como código heredado.

## Regla para marketing/Drive

El frontend no debe invocar webhooks Make/Zapier ni APIs de Drive. Debe consumir estado y acciones expuestas por el backend. El contrato exacto debe definirse antes de implementar.
