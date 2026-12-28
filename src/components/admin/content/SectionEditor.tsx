import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import { apiClient } from '@/lib/apiClient';
import type { SectionSpec } from '@/content/sections';
import type { SectionKey, SiteContent } from '@/content/types';
import { mergeContent, SITE_CONTENT_QUERY_KEY } from '@/hooks/useSiteContent';
import { validateDraft } from '@/content/draft';
import ContentForm from './ContentForm';
import ContentPreview from './ContentPreview';

type Values = Record<string, unknown>;
type HistoryRow = { id: number; data: Values; createdAt: string; createdBy: string | null };

const url = (key: SectionKey) => `/admin/contenido/${key}`;

const summary = (data: Values) => {
  const items = data.items as Values[] | undefined;
  if (items) return `${items.length} elemento(s): ${items.map((i) => i.title ?? i.name ?? i.q).join(', ')}`;
  return String(data.title ?? data.text ?? data.phone ?? '');
};

const errorBody = (error: unknown) =>
  isAxiosError(error)
    ? (error.response?.data as { error?: { message?: string; fields?: { path: string; message: string }[] } })?.error
    : undefined;

type Props = { spec: SectionSpec; onDirtyChange: (dirty: boolean) => void };

const SectionEditor = ({ spec, onDirtyChange }: Props) => {
  const queryClient = useQueryClient();
  const [edited, setEdited] = useState<Values | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploads, setUploads] = useState(0);

  const current = useQuery({
    queryKey: ['admin-content', spec.key],
    queryFn: async () => (await apiClient.get<{ data: Values | null }>(url(spec.key))).data,
    refetchOnWindowFocus: false,
    gcTime: 0,
  });
  const history = useQuery({
    queryKey: ['admin-content', spec.key, 'history'],
    queryFn: async () => (await apiClient.get<HistoryRow[]>(`${url(spec.key)}/history`)).data,
    refetchOnWindowFocus: false,
  });

  const dirty = edited !== null;
  useEffect(() => {
    onDirtyChange(dirty);
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, onDirtyChange]);

  const applySaved = async (saved: { data: Values }) => {
    queryClient.setQueryData(['admin-content', spec.key], saved);
    setEdited(null);
    setErrors({});
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-content', spec.key, 'history'] }),
      queryClient.invalidateQueries({ queryKey: SITE_CONTENT_QUERY_KEY }),
    ]);
  };

  const onError = (error: unknown) => {
    const body = errorBody(error);
    if (body?.fields) setErrors(Object.fromEntries(body.fields.map((f) => [f.path, f.message])));
    toast.error(body?.message || 'No se pudo guardar. Probá de nuevo.');
  };

  const publish = useMutation({
    mutationFn: async (data: Values) => (await apiClient.put(url(spec.key), { data })).data,
    onSuccess: async (saved) => {
      toast.success('Publicado. En el sitio puede tardar un minuto.');
      await applySaved(saved);
    },
    onError,
  });
  const restore = useMutation({
    mutationFn: async (id: number) => (await apiClient.post(`${url(spec.key)}/restore/${id}`)).data,
    onSuccess: async (saved) => {
      toast.success('Versión restaurada y publicada.');
      await applySaved(saved);
    },
    onError,
  });

  if (current.isLoading) return <p className="text-gray-500">Cargando…</p>;
  if (current.isError) {
    // Sin lo publicado no se edita: se podria pisar con los textos de respaldo.
    return (
      <div role="alert" className="space-y-3">
        <p className="text-red-600">No se pudo cargar esta sección.</p>
        <button type="button" className="min-h-[44px] rounded-lg border px-4" onClick={() => current.refetch()}>
          Reintentar
        </button>
      </div>
    );
  }

  const draft = edited ?? (mergeContent(spec.key, current.data?.data) as Values);
  const busy = publish.isPending || restore.isPending || uploads > 0;

  const submit = () => {
    const found = validateDraft(spec, draft);
    setErrors(found);
    if (Object.keys(found).length) return toast.error('Revisá los campos marcados.');
    publish.mutate(draft);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-4 min-w-0">
        <ContentForm spec={spec} value={draft} errors={errors} onChange={setEdited}
          onBusy={(on) => setUploads((n) => n + (on ? 1 : -1))} />
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={busy} onClick={submit}
            className="min-h-[48px] rounded-lg bg-[#ec520b] px-8 font-semibold text-white disabled:opacity-50">
            {publish.isPending ? 'Publicando…' : 'Publicar'}
          </button>
          {dirty && (
            <button type="button" disabled={busy} className="min-h-[48px] rounded-lg border bg-white px-4"
              onClick={() => { setEdited(null); setErrors({}); }}>
              Descartar cambios
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6 min-w-0">
        <section>
          <h3 className="mb-2 font-semibold text-[#022550]">Vista previa</h3>
          <ContentPreview section={spec.key} value={draft as SiteContent[SectionKey]} />
        </section>
        <section>
          <h3 className="mb-2 font-semibold text-[#022550]">Historial</h3>
          {history.isLoading && <p className="text-sm text-gray-500">Cargando…</p>}
          {history.isError && <p className="text-sm text-red-600">No se pudo cargar el historial.</p>}
          {history.data?.length === 0 && <p className="text-sm text-gray-500">Todavía no hay versiones anteriores.</p>}
          <ul className="space-y-2">
            {history.data?.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 rounded-lg border bg-white p-3">
                <div className="min-w-0 text-sm">
                  <p className="font-medium">
                    {new Date(row.createdAt).toLocaleString('es-AR')} · {row.createdBy ?? '—'}
                  </p>
                  <p className="truncate text-gray-500">{summary(row.data)}</p>
                </div>
                <button type="button" disabled={busy} className="min-h-[44px] shrink-0 rounded-lg border px-3 text-sm"
                  onClick={() => {
                    if (window.confirm('¿Publicar esta versión anterior? Se pierden los cambios sin publicar.')) {
                      restore.mutate(row.id);
                    }
                  }}>
                  Restaurar
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default SectionEditor;
