import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MessageSquareWarning, RefreshCw } from 'lucide-react';
import { useAdminStats } from '@/hooks/useAdminStats';
import { ErrorState, LoadingState, MigrationNotice } from '@/components/admin/QueryState';
import SyncStatusCard from '@/components/admin/SyncStatusCard';
import { Button } from '@/components/ui/button';
import { STATUS_LABELS, sourceLabel } from '@/lib/adminApi';
import { formatDateTime } from '@/lib/format';

const Kpi: React.FC<{ label: string; value: number; hint?: string }> = ({ label, value, hint }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4">
    <div className="text-3xl font-bold text-[#022550]">{value}</div>
    <div className="mt-1 text-sm text-gray-700">{label}</div>
    {hint && <div className="text-xs text-gray-500">{hint}</div>}
  </div>
);

const Dashboard: React.FC = () => {
  const { data, isLoading, isError, isFetching, refetch } = useAdminStats();
  const [days, setDays] = useState<7 | 30>(7);
  const period = data && (days === 7 ? data.leads.last_7_days : data.leads.last_30_days);
  const maxSource = Math.max(1, ...(period?.by_source.map((s) => s.count) ?? []));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-[#022550]">Inicio</h2>
        <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="h-11">
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} /> Actualizar
        </Button>
      </div>

      {isLoading && <LoadingState label="Cargando métricas..." />}
      {isError && !data && (
        <ErrorState message="No se pudieron cargar las métricas." onRetry={() => refetch()} />
      )}

      {data && period && (
        <>
          <MigrationNotice show={!data.features.whatsapp_clicks || !data.features.lead_notes} />

          <Link
            to="/admin/leads"
            className={`flex min-h-[72px] items-center gap-3 rounded-xl border p-4 ${
              data.leads.without_reply ? 'border-[#ec520b] bg-orange-50' : 'border-gray-200 bg-white'
            }`}
          >
            <MessageSquareWarning className="h-7 w-7 shrink-0 text-[#ec520b]" />
            <span className="flex-1">
              <span className="block text-2xl font-bold text-[#022550]">{data.leads.without_reply}</span>
              <span className="text-sm text-gray-700">consultas del formulario sin responder</span>
            </span>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </Link>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {([7, 30] as const).map((n) => {
              const w = n === 7 ? data.leads.last_7_days : data.leads.last_30_days;
              return (
                <Kpi key={n} label={`Leads en ${n} días`} value={w.total}
                  hint={`${w.form} formulario · ${w.whatsapp} WhatsApp`} />
              );
            })}
            <Kpi label="Propiedades activas" value={data.properties.active_total}
              hint={data.properties.by_operation.map((o) => `${o.count} en ${o.operation}`).join(' · ')} />
            <Kpi label="Destacadas" value={data.properties.featured} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SyncStatusCard />

            <section aria-labelledby="source-title" className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 id="source-title" className="font-semibold text-[#022550]">Leads por origen</h3>
                <div className="flex gap-1">
                  {([7, 30] as const).map((n) => (
                    <Button key={n} variant={days === n ? 'default' : 'outline'} aria-pressed={days === n}
                      onClick={() => setDays(n)} className="h-11">
                      {n} días
                    </Button>
                  ))}
                </div>
              </div>
              {period.by_source.length === 0 && (
                <p className="py-4 text-sm text-gray-500">Sin leads en este período.</p>
              )}
              <ul className="space-y-2">
                {period.by_source.map((s) => (
                  <li key={s.source} className="text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="truncate text-gray-700">{sourceLabel(s.source)}</span>
                      <span className="font-semibold">{s.count}</span>
                    </div>
                    <div className="h-2 rounded bg-gray-100">
                      <div className="h-2 rounded bg-[#ec520b]" style={{ width: `${(s.count / maxSource) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              {period.by_utm.length > 0 && (
                <>
                  <h4 className="mb-1 mt-4 text-xs font-semibold uppercase text-gray-400">Campañas (utm)</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {period.by_utm.slice(0, 8).map((u) => {
                      const label = [u.utm_source, u.utm_medium, u.utm_campaign].filter(Boolean).join(' / ');
                      return (
                        <li key={label} className="flex justify-between gap-2">
                          <span className="truncate">{label}</span>
                          <span className="font-semibold">{u.count}</span>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </section>
          </div>

          <section aria-labelledby="latest-title" className="rounded-xl border border-gray-200 bg-white">
            <h3 id="latest-title" className="p-4 pb-2 font-semibold text-[#022550]">Últimos leads</h3>
            {data.leads.latest.length === 0 && (
              <p className="p-4 text-sm text-gray-500">Todavía no hay leads.</p>
            )}
            <ul className="divide-y divide-gray-100">
              {data.leads.latest.map((lead) => (
                <li key={lead.key}>
                  <Link to={`/admin/leads?lead=${lead.key}`} className="flex min-h-[56px] items-center gap-3 px-4 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-gray-800">
                        {lead.name || sourceLabel(lead.source)}
                      </span>
                      <span className="block truncate text-xs text-gray-500">
                        {lead.property?.title || 'Consulta general'} · {formatDateTime(lead.created_at)}
                      </span>
                    </span>
                    <span className="text-xs text-gray-600">{STATUS_LABELS[lead.status]}</span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
