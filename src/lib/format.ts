export const formatDateTime = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString('es-AR', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      })
    : '—';

export const formatDuration = (seconds?: number | null) => {
  if (seconds === null || seconds === undefined) return '—';
  if (seconds < 60) return `${seconds} s`;
  return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
};

// Panel de la propiedad en el CRM de Tokko. Configurable porque Tokko no documenta la URL.
const TOKKO_PROPERTY_URL =
  import.meta.env.VITE_TOKKO_PROPERTY_URL || 'https://www.tokkobroker.com/property/';

export const tokkoPropertyUrl = (tokkoId: number) =>
  `${TOKKO_PROPERTY_URL.replace(/\/?$/, '/')}${tokkoId}/`;
