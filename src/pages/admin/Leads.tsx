import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Download, RefreshCw } from 'lucide-react';
import { useAdminLeads } from '@/hooks/useAdminLeads';
import { useToast } from '@/hooks/useToast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ErrorState, LoadingState, MigrationNotice } from '@/components/admin/QueryState';
import LeadCard from '@/components/admin/leads/LeadCard';
import LeadDetail from '@/components/admin/leads/LeadDetail';
import {
  AdminLead, PIPELINE_STATUSES, PipelineStatus, STATUS_LABELS, sourceLabel,
} from '@/lib/adminApi';
import { EMPTY_FILTERS, downloadCsv, filterLeads, leadsToCsv } from '@/lib/leadUtils';

const PAGE_SIZE = 30;
const selectClass = 'h-11 w-full rounded-md border border-gray-300 bg-white px-2 text-sm';

const Column: React.FC<{
  status: PipelineStatus;
  leads: AdminLead[];
  onOpen: (lead: AdminLead) => void;
  onStatusChange: (lead: AdminLead, status: PipelineStatus) => void;
}> = ({ status, leads, onOpen, onStatusChange }) => {
  const [open, setOpen] = useState(status !== 'cerrado' && status !== 'descartado');
  const [limit, setLimit] = useState(PAGE_SIZE);
  return (
    <section aria-label={STATUS_LABELS[status]} className="rounded-xl bg-gray-100 p-2 lg:w-72 lg:shrink-0 xl:min-w-0 xl:flex-1">
      {/* Grupo plegable en móvil; en escritorio es una columna siempre abierta. */}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex h-11 w-full items-center justify-between px-2 font-semibold text-[#022550] lg:pointer-events-none">
        <span>{STATUS_LABELS[status]} ({leads.length})</span>
        <ChevronDown className={`h-4 w-4 lg:hidden ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`space-y-2 ${open ? '' : 'hidden lg:block'}`}>
        {leads.length === 0 && <p className="p-3 text-center text-sm text-gray-400">Sin leads</p>}
        {leads.slice(0, limit).map((lead) => (
          <LeadCard key={lead.key} lead={lead} onOpen={() => onOpen(lead)}
            onStatusChange={(next) => onStatusChange(lead, next)} />
        ))}
        {leads.length > limit && (
          <Button variant="outline" onClick={() => setLimit(limit + PAGE_SIZE)} className="h-11 w-full">
            Ver más ({leads.length - limit})
          </Button>
        )}
      </div>
    </section>
  );
};

const Leads: React.FC = () => {
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [range, setRange] = useState({ from: '', to: '' });
  const { data, isLoading, isError, isFetching, refetch, update, remove } = useAdminLeads(range);

  // Primero las consultas del formulario: son las que esperan respuesta y los clics
  // de WhatsApp, mucho más numerosos, las taparían. El sort es estable por fecha.
  const items = useMemo(
    () => [...(data?.items ?? [])].sort((a, b) => Number(a.kind === 'whatsapp') - Number(b.kind === 'whatsapp')),
    [data],
  );
  const filtered = useMemo(() => filterLeads(items, filters), [items, filters]);
  const unique = (values: (string | undefined)[]) =>
    Array.from(new Set(values.filter(Boolean) as string[])).sort();
  const properties = useMemo(() => unique(items.map((l) => l.property?.title)), [items]);
  const sources = useMemo(() => unique(items.map((l) => l.source)), [items]);

  const selected = items.find((l) => l.key === params.get('lead')) ?? null;
  const open = (lead: AdminLead | null) => setParams(lead ? { lead: lead.key } : {}, { replace: true });
  const hasFilters = Object.values(filters).some(Boolean) || Boolean(range.from || range.to);

  const changeStatus = (lead: AdminLead, estado: PipelineStatus) =>
    update.mutate({ lead, changes: { estado } }, {
      onSuccess: () => showToast(`Pasó a ${STATUS_LABELS[estado]}`, 'success'),
      onError: () => showToast('No se pudo cambiar el estado', 'error'),
    });

  const saveNote = (lead: AdminLead, nota: string) =>
    update.mutate({ lead, changes: { nota } }, {
      onSuccess: () => showToast('Nota guardada', 'success'),
      onError: () => showToast('No se pudo guardar la nota', 'error'),
    });

  const deleteLead = (lead: AdminLead) =>
    remove.mutate(lead, {
      onSuccess: () => { open(null); showToast('Lead eliminado', 'success'); },
      onError: () => showToast('No se pudo eliminar el lead', 'error'),
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold text-[#022550]">Leads</h2>
        <div className="flex gap-2">
          <Button variant="outline" className="h-11" disabled={!filtered.length}
            onClick={() => downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, leadsToCsv(filtered))}>
            <Download className="mr-2 h-4 w-4" /> CSV
          </Button>
          <Button variant="outline" className="h-11" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} /> Actualizar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 bg-white p-3 lg:grid-cols-6">
        <Input aria-label="Buscar" placeholder="Buscar nombre, teléfono, mensaje..." value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="col-span-2 h-11" />
        <select aria-label="Propiedad" className={selectClass} value={filters.property}
          onChange={(e) => setFilters({ ...filters, property: e.target.value })}>
          <option value="">Todas las propiedades</option>
          {properties.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select aria-label="Origen" className={selectClass} value={filters.source}
          onChange={(e) => setFilters({ ...filters, source: e.target.value })}>
          <option value="">Todos los orígenes</option>
          {sources.map((s) => <option key={s} value={s}>{sourceLabel(s)}</option>)}
        </select>
        <label className="text-xs text-gray-500">
          Desde
          <Input type="date" value={range.from} max={range.to || undefined} className="h-11"
            onChange={(e) => setRange({ ...range, from: e.target.value })} />
        </label>
        <label className="text-xs text-gray-500">
          Hasta
          <Input type="date" value={range.to} min={range.from || undefined} className="h-11"
            onChange={(e) => setRange({ ...range, to: e.target.value })} />
        </label>
        {hasFilters && (
          <Button variant="ghost" className="col-span-2 h-11 lg:col-span-6"
            onClick={() => { setFilters(EMPTY_FILTERS); setRange({ from: '', to: '' }); }}>
            Limpiar filtros
          </Button>
        )}
      </div>

      {isLoading && <LoadingState label="Cargando leads..." />}
      {isError && <ErrorState message="No se pudieron cargar los leads." onRetry={() => refetch()} />}

      {data && (
        <>
          <MigrationNotice show={!data.features.whatsapp_clicks || !data.features.lead_notes} />
          {data.truncated && (
            <p className="text-sm text-amber-700">Se muestran los más recientes. Usá las fechas para ver anteriores.</p>
          )}
          {filtered.length === 0 ? (
            <p className="rounded-xl border border-gray-200 bg-white py-10 text-center text-gray-500">
              {hasFilters ? 'No hay leads que coincidan con los filtros.' : 'Todavía no hay leads.'}
            </p>
          ) : (
            <div className="space-y-3 lg:flex lg:items-start lg:gap-3 lg:space-y-0 lg:overflow-x-auto lg:pb-2">
              {PIPELINE_STATUSES.map((status) => (
                <Column key={status} status={status} leads={filtered.filter((l) => l.status === status)}
                  onOpen={open} onStatusChange={changeStatus} />
              ))}
            </div>
          )}
        </>
      )}

      <Sheet open={Boolean(selected)} onOpenChange={(value) => !value && open(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle className="text-[#022550]">{selected.name || sourceLabel(selected.source)}</SheetTitle>
              </SheetHeader>
              <LeadDetail key={selected.key} lead={selected}
                notesAvailable={Boolean(data?.features.lead_notes)}
                savingNote={update.isPending && update.variables?.changes.nota !== undefined}
                onStatusChange={(status) => changeStatus(selected, status)}
                onSaveNote={(note) => saveNote(selected, note)}
                onDelete={() => deleteLead(selected)} />
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Leads;
