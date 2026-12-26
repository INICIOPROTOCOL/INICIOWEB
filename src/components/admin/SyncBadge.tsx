import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SyncStatus } from '@/lib/adminApi';
import { formatDateTime, tokkoPropertyUrl } from '@/lib/format';

// Último sync de una propiedad Tokko: el último exitoso, salvo que haya fallado ella.
const SyncBadge: React.FC<{
  property: { tokko_id?: number | null; origen?: string };
  status?: SyncStatus;
}> = ({ property, status }) => {
  if (!property.tokko_id || property.origen === 'manual') return null;
  const failed = status?.failed_tokko_ids.includes(property.tokko_id);

  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 text-xs">
      <span className={failed ? 'font-medium text-amber-700' : 'text-gray-500'}>
        {failed
          ? 'Falló en el último sync'
          : status?.last_success_at
            ? `Sincronizada ${formatDateTime(status.last_success_at)}`
            : 'Sin dato de sincronización'}
      </span>
      <a href={tokkoPropertyUrl(property.tokko_id)} target="_blank" rel="noopener noreferrer"
        className="flex min-h-[44px] items-center gap-1 px-1 font-medium text-[#022550] underline">
        Ver en Tokko <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
};

export default SyncBadge;
