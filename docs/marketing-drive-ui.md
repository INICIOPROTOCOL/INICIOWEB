# Propuesta UI para marketing y Google Drive

## Alcance

Esta es una propuesta futura. No existe integración Make, Zapier, marketing ni Drive en el frontend actual.

El backend debe persistir estado, disparar el webhook, manejar idempotencia/reintentos y guardar error y link Drive cuando corresponda.

## Estados recomendados

| Estado | Texto visible | Tratamiento |
|---|---|---|
| `pending` | Pendiente de envío a marketing | badge neutro |
| `processing` | Enviando a marketing | indicador de actividad |
| `sent` | Enviada a marketing | badge exitoso y link Drive opcional |
| `failed` | Falló envío a marketing | badge de error, detalle y reintento opcional |
| `not_applicable` | No aplica | ocultar o badge secundario |

La confirmación debe separar persistencia de integración:

- “Propiedad guardada correctamente.”
- “Pendiente de envío a marketing.”
- “Propiedad guardada, pero falló el envío a marketing.”

Recomendación: considerar el alta exitosa si la propiedad quedó guardada, aunque marketing falle.

## Dónde mostrarlo

### Listado admin

En `src/pages/admin/Propiedades.tsx`:

- badge junto a “Tokko”/origen;
- filtro por origen `tokko/manual`;
- filtro por estado marketing;
- acción de reintento solo para `failed`, si el backend la habilita.

### Formulario y resultado

- toast principal por persistencia;
- segundo mensaje por estado marketing;
- no bloquear el formulario esperando Make/Drive;
- si es asíncrono, refrescar o consultar estado con política acotada.

### Edición

Mostrar última sincronización, error y link Drive en un bloque de solo lectura. Definir si cada edición reenvía automáticamente o requiere acción manual.

### Sitio público

No mostrar estado interno ni link Drive.

## Datos sugeridos del backend

Nombres ilustrativos, no contrato aprobado:

```ts
type MarketingSync = {
  status: 'pending' | 'processing' | 'sent' | 'failed' | 'not_applicable';
  lastAttemptAt?: string | null;
  syncedAt?: string | null;
  errorMessage?: string | null;
  driveFolderUrl?: string | null;
};
```

Evitar exponer payloads internos, secretos de webhook o IDs sensibles.

## Datos faltantes o débiles para marketing

Confirmar si se necesitan:

- nombre interno/código de campaña;
- resumen comercial corto;
- público objetivo y llamados a la acción;
- beneficios destacados;
- prioridad o fecha objetivo;
- canales autorizados;
- contacto responsable;
- restricciones legales;
- aprobación explícita para difusión.

## Requisitos de imágenes

Marketing probablemente necesite:

- al menos una imagen obligatoria para manuales;
- orden estable y principal explícita;
- nombre original, MIME, tamaño, dimensiones y orientación;
- texto alternativo/caption opcional;
- URLs persistentes accesibles por backend;
- identificación de imágenes removidas o reemplazadas;
- estado de aprobación, si aplica.

Hoy el frontend solo envía URL, principal y orden.

## Decisiones pendientes

- momento del disparo: creación, finalización de imágenes o acción manual;
- comportamiento al editar;
- permisos del link Drive y del reintento;
- polling, refresh manual o actualización en tiempo real;
- alcance: solo manuales o también Tokko.
