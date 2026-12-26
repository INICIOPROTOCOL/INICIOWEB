import React from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useSyncStatus } from '@/hooks/useSyncStatus';
import { ErrorState, LoadingState } from '@/components/admin/QueryState';
import { formatDateTime, formatDuration } from '@/lib/format';

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between gap-3 py-1">
    <dt className="text-gray-500">{label}</dt>
    <dd className="text-right font-medium text-gray-800">{value}</dd>
  </div>
);

const SyncStatusCard: React.FC = () => {
  const { data, isLoading, isError, refetch } = useSyncStatus();
  const run = data?.last_run;
  const failures = data?.failures_24h.count ?? 0;
  const healthy = run?.status === 'ok' && !run.errors && failures === 0;

  return (
    <section aria-labelledby="sync-title" className="rounded-xl border border-gray-200 bg-white p-4">
      <h3 id="sync-title" className="mb-3 flex items-center gap-2 font-semibold text-[#022550]">
        <RefreshCw className="h-4 w-4" /> Sincronización con Tokko
      </h3>
      {isLoading && <LoadingState />}
      {isError && <ErrorState message="No se pudo consultar el estado del sync." onRetry={() => refetch()} />}
      {data && !run && <p className="text-sm text-gray-500">Todavía no hay corridas registradas.</p>}
      {data && run && (
        <>
          <p className={`mb-2 flex items-center gap-2 text-sm font-medium ${healthy ? 'text-green-700' : 'text-amber-700'}`}>
            {healthy ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            {run.status === 'failed' ? 'La última corrida falló' : healthy ? 'Todo en orden' : 'Funciona, con errores para revisar'}
          </p>
          <dl className="text-sm">
            <Row label="Última corrida" value={formatDateTime(run.at)} />
            <Row label="Último sync exitoso" value={formatDateTime(data.last_success_at)} />
            <Row label="Duración" value={formatDuration(run.duration_seconds)} />
            <Row label="Sincronizadas" value={run.synced ?? '—'} />
            <Row label="Errores" value={run.errors ?? run.error_code ?? '—'} />
            <Row label="Fallos en 24 h" value={failures} />
            <Row label="Próxima corrida" value={formatDateTime(data.next_run_at)} />
          </dl>
        </>
      )}
    </section>
  );
};

export default SyncStatusCard;
