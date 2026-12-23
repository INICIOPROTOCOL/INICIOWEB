# Variables de entorno

Vite solo expone al navegador variables con prefijo `VITE_`. No colocar secretos de servidor en ninguna de ellas.

| Variable | Requerida | Consumidor | Uso |
|---|---|---|---|
| `VITE_API_URL` | recomendada | múltiples módulos | Base de la API propia; muchos usan fallback local |
| `VITE_SUPABASE_URL` | sí para admin/uploads | `src/lib/supabaseClient.ts` | Supabase para Auth y Storage |
| `VITE_SUPABASE_ANON_KEY` | sí para admin/uploads | `src/lib/supabaseClient.ts` | Clave anon pública; nunca service role |
| `VITE_META_PIXEL_ID` | opcional | `src/utils/metaPixel.ts` | Inicializa Meta Pixel |
| `VITE_GA_MEASUREMENT_ID` | opcional | `src/utils/googleAnalytics.ts`, plantilla | Inicializa GA4 |

`.env.example` es la plantilla recomendada y no debe contener valores reales.

## Observaciones

- `VITE_API_URL` debe incluir `/api` si el despliegue lo requiere.
- Si cambia el origen del backend, actualizar `connect-src` de la CSP en `vercel.json`.
- El frontend no valida al iniciar que Supabase esté configurado.
- Existe una referencia comentada a `VITE_GOOGLE_MAPS_API_KEY`, pero no es activa.
- Make/Zapier/Drive no deben agregar secretos `VITE_*`; sus credenciales deben vivir en backend.
- `.env` está actualmente versionado por Git y no aparece ignorado por una regla explícita en `.gitignore`. Auditar su historial y dejar de versionarlo mediante un cambio operativo coordinado; no copiar valores a documentación.
