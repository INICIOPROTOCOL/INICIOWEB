# Riesgos y deuda técnica conocida

## Alta de propiedades e integración futura

- El alta ocurre en dos fases: `POST` y luego upload + `PUT` de imágenes. Una falla intermedia deja propiedad creada sin imágenes mientras la UI muestra error.
- Un webhook disparado en el `POST` puede ejecutarse antes de que existan imágenes.
- No hay idempotencia visible ni acción explícita de “alta finalizada”.
- El error de guardado no distingue persistencia, upload o segundo PUT.
- Quitar todas las imágenes puede no persistirse porque no se hace PUT con `imagenes: []`.
- No se elimina el archivo físico de Supabase Storage al quitar una URL o propiedad.

## Validaciones

- La UI anuncia máximo 10MB para imágenes, pero no lo valida.
- No hay límite de cantidad, dimensiones o formatos específicos.
- No se exigen imágenes, operación ni precio.
- `superficie_lote` muestra `required`, pero `handleSave` no lo valida.
- No se validan rangos negativos ni coherencia.
- `banos` admite pasos de 0.5, pero se convierte con `parseInt`.

## Contratos y modelos

- Hay formas inconsistentes para operaciones: `tipo_operacion`, `tipos_operacion` y `tipo_operacion_id`.
- Las respuestas se interpretan como array directo, `data` anidado o `properties`.
- No hay tipos compartidos; cada página redefine `Propiedad`.
- `estado_propiedad`, latitud, longitud y `operaciones[].disponible` no se envían.
- La documentación histórica contiene contradicciones.

## Seguridad y acceso

- `ProtectedRoute` protege navegación con Supabase Auth, pero las llamadas al backend observadas no adjuntan token.
- Uploads directos dependen de políticas correctas del bucket público.
- El frontend consulta el agente por email y confía en la respuesta para `agente_id`.
- No exponer webhook ni credenciales Make/Zapier/Drive en variables Vite.
- `.env` está versionado por Git. Debe auditarse y corregirse de forma coordinada; si alguna vez contuvo secretos, removerlo del último commit no limpia el historial.

## UX y mantenimiento

- El admin usa loader de pantalla completa durante cualquier guardado o toggle.
- No hay progreso por imagen, cancelación ni recuperación de alta parcial.
- Los filtros públicos se aplican después de descargar todas las propiedades.
- No existe cliente API centralizado ni política común de errores/auth.
- TanStack Query está montado, pero no se usa en los flujos inspeccionados.
- `src/services/supabaseService.ts` parece heredado y no está importado.
- TypeScript tiene `strict: false` y no hay script de tests.
- El build advierte claves duplicadas en el objeto de `src/utils/capitalize.ts`.
- El bundle JS principal supera 500 kB minificado y Vite recomienda code splitting.
- La base local de Browserslist/caniuse-lite está desactualizada.

## Riesgos específicos de marketing/Drive

- El estado debe persistirse en backend, no solo en memoria.
- Reintentar sin endpoint idempotente puede duplicar carpetas o publicaciones.
- Exponer link Drive sin autorización puede filtrar material interno.
- Disparar marketing por cada PUT puede generar múltiples envíos.
- Debe definirse cómo manejar edición, eliminación y cambios posteriores de imágenes.
