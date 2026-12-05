# Payload actual del formulario de propiedades

Fuente: `handleSave` en `src/pages/admin/Propiedades.tsx`.

## Alta y primera actualización

`POST /propiedades` y el primer `PUT /propiedades/:id` reciben:

```json
{
  "titulo": "Casa moderna",
  "descripcion": "Texto o null",
  "area_construida": 120.5,
  "area_total": 300,
  "habitaciones": 3,
  "banos": 2,
  "garages": 1,
  "direccion": "Dirección",
  "tipo_propiedad_id": 2,
  "ubicacion_id": 5,
  "agente_id": 7,
  "caracteristicas_ids": [1, 4, 9],
  "operaciones": [
    {
      "tipo_operacion_id": 2,
      "precio": 150000,
      "moneda": "USD"
    }
  ],
  "destacada": false,
  "superficie_lote": null,
  "frente": null,
  "fondo": null
}
```

Los campos numéricos vacíos se envían como `null`. Las operaciones sin tipo o sin precio se eliminan antes del envío.

## Campos del estado que no llegan al payload

- `latitud`
- `longitud`
- `estado_propiedad`
- `operaciones[].disponible`
- archivos de `imagenes`
- `imagenesExistentes` como nombre de campo

`slug`, `origen` y `tokko_id` tampoco se envían; deben ser responsabilidad del backend.

## Imágenes

Los archivos no se mandan a `POST /propiedades`. Después de obtener el ID se sube cada `File` a Supabase Storage y se hace otro `PUT /propiedades/:id` con el payload base más:

```json
{
  "imagenes": [
    {
      "url": "https://...",
      "esPrincipal": true,
      "orden": 0
    },
    {
      "url": "https://...",
      "esPrincipal": false,
      "orden": 1
    }
  ]
}
```

Las imágenes nuevas se agregan antes de las existentes. La primera nueva pasa a ser principal. Si no queda ninguna imagen, el segundo PUT no se ejecuta.

## Validaciones actuales

Obligatorios efectivos: `titulo`, `direccion`, `tipo_propiedad_id`, `ubicacion_id` y el `agente_id` obtenido desde el email autenticado.

No hay validación efectiva de operación, precio, imágenes, máximo 10MB, dimensiones, cantidad, rangos numéricos ni superficie de lote para terrenos.

## Implicación para marketing

Un evento de marketing disparado por el primer `POST` no incluiría imágenes. El backend debe definir un momento confiable para encolar marketing, o exponer una confirmación explícita de finalización. No resolver esto con un webhook directo desde el navegador.
