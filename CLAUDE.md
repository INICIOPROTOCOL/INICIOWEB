# Frontend Inicio Inmobiliaria

## Operational context

Frontend React 18 + TypeScript + Vite para el sitio público y el CMS de una inmobiliaria.

- Router principal: `src/App.tsx`.
- Listado público: `src/pages/Properties.tsx`.
- Detalle público: `src/pages/PropertyDetail.tsx`.
- Tarjetas y navegación a detalle: `src/components/PropertyCard.tsx`.
- CRUD admin de propiedades: `src/pages/admin/Propiedades.tsx`.
- Auth admin: Supabase Auth mediante `src/contexts/AuthContext.tsx`.
- API propia: Axios/fetch contra `VITE_API_URL`, normalmente con fallback a `http://localhost:3000/api`.
- Uploads del formulario de propiedades: directos a Supabase Storage mediante `src/lib/uploadImage.ts`.

La fuente de verdad funcional es el código activo. `ENDPOINTS_FRONTEND.md` documenta listado y detalle público, pero parte de la documentación histórica en `README.md` y `docs/README_CMS.md` puede estar desactualizada.

## Property save flow

`src/pages/admin/Propiedades.tsx` implementa alta y edición en una sola pantalla:

1. Valida título, dirección, tipo, ubicación y agente actual.
2. Crea o actualiza la propiedad por API sin imágenes.
3. Sube archivos nuevos directamente a Supabase Storage.
4. Hace un segundo `PUT /propiedades/:id` con las URLs de imágenes.
5. Muestra toast y recarga el listado.

El flujo no tiene integración de marketing/Drive. No agregar llamadas directas a Make, Zapier o Drive desde el navegador.

## Read before changing properties

- `docs/property-ui-flow.md`
- `docs/property-form-payload.md`
- `docs/api-client.md`
- `docs/marketing-drive-ui.md`
- `docs/known-risks.md`
- `ENDPOINTS_FRONTEND.md`

## Next task for Claude

Adaptar la UI para acompañar la integración backend de marketing/Drive sin romper el flujo actual de alta manual. La UI deberá consumir y mostrar el estado persistido por el backend; el frontend no debe ejecutar el webhook ni administrar Google Drive.

## Questions before implementation

- ¿El usuario interno necesita ver estado de envío a marketing?
- ¿Debe poder reintentar el envío manualmente?
- ¿Debe mostrarse link a carpeta Drive?
- ¿Marketing necesita campos nuevos en el formulario?
- ¿Las imágenes se cargan como archivos o solo como URLs?
- ¿La carga manual debe obligar imágenes?
- ¿El alta debe considerarse exitosa aunque falle marketing?
- ¿Debe haber filtros por origen: Tokko/manual?
- ¿Debe haber filtros por sync marketing: pendiente/enviado/fallido?
- ¿El webhook se dispara al crear la propiedad o después de confirmar imágenes?
- ¿Editar una propiedad ya enviada debe volver a sincronizarla?
- ¿Qué roles pueden ver el link de Drive o reintentar?
