# Flujo UI de propiedades

## Sitio público

`src/pages/Home.tsx` consulta `GET /propiedades?destacada=true&limit=3`, vuelve a filtrar `destacada === true` y renderiza `PropertyCard`. Muestra skeletons, error o mensaje vacío.

`src/pages/Properties.tsx` consulta `GET /propiedades` y catálogos. Los filtros de operación, tipo, ciudad, habitaciones y precio se aplican en memoria; parte del estado se refleja en query params.

`src/components/PropertyCard.tsx` navega a `/propiedad/${property.slug || property.id}` y genera el mismo enlace para WhatsApp.

`src/pages/PropertyDetail.tsx` intenta detalle por ID cuando el segmento es numérico y luego por slug. También carga tipos de operación y características, y ordena imágenes con principal primero.

## Admin: listado

Ruta: `/admin/propiedades`.

`src/pages/admin/Propiedades.tsx` carga propiedades, tipos, ubicaciones, características, tipos de operación y tipos de característica. Ofrece búsqueda por texto y filtros de tipo, operación y destacada.

Cada tarjeta muestra imagen, badge destacada y badge Tokko cuando `tokko_id` existe.

## Admin: alta manual

El botón “Nueva Propiedad” abre un formulario embebido en la misma página.

Campos actuales:

- título, tipo y descripción;
- superficies, habitaciones, baños y cochera;
- superficie de lote, frente y fondo solo cuando `tipo_propiedad_id === "4"`;
- ubicación y dirección;
- una o más operaciones;
- características;
- imágenes nuevas;
- destacada.

El agente no se selecciona: se obtiene con `GET /usuarios/by-email?email=...` usando el email de Supabase Auth.

Secuencia:

1. Validación local mínima.
2. `POST /propiedades` sin imágenes.
3. Upload secuencial de archivos a Supabase Storage.
4. Segundo `PUT /propiedades/:id` con payload completo e imágenes, solo si hay imágenes para enviar.
5. Toast “Propiedad creada correctamente”.
6. Recarga de `GET /propiedades` y cierre del formulario.

## Admin: edición y eliminación

Editar carga la propiedad en el mismo formulario y ejecuta `PUT /propiedades/:id`. `slug`, `origen` y `tokko_id` no se editan.

Eliminar usa confirmación nativa y `DELETE /propiedades/:id`.

El toggle destacada solo se muestra para propiedades con `tokko_id` y llama `PATCH /propiedades/tokko/:tokko_id/destacada`. El formulario, sin embargo, envía `destacada` en altas y ediciones.

## Validaciones y feedback

Obligatorios efectivos antes de guardar:

- título;
- dirección;
- tipo de propiedad;
- ubicación;
- agente actual.

No se exige operación, precio, descripción ni imágenes. `superficie_lote` tiene atributo HTML `required`, pero el botón llama `handleSave` sin submit de formulario, por lo que no se aplica.

Imágenes:

- selector acepta `image/*`;
- drag and drop filtra por MIME de imagen;
- la UI dice “hasta 10MB”, pero no hay validación de tamaño;
- no hay límite de cantidad ni validación de dimensiones/formato;
- la primera imagen nueva queda principal antes que las existentes.

Feedback:

- loader de página completa durante carga o guardado;
- toasts genéricos de éxito/error;
- no hay progreso por archivo ni estado de alta parcial.

## Comportamientos delicados

- `latitud`, `longitud` y `estado_propiedad` existen en estado, pero sus controles están comentados y no se envían.
- quitar todas las imágenes existentes puede no persistirse porque no se hace el segundo PUT cuando `imagenesPayload` queda vacío.
- una falla después del POST puede dejar una propiedad creada aunque la UI informe error.
