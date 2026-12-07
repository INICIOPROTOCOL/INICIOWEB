import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Search, Mail, Phone, Calendar, Tag, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface LeadAttribution {
  id: number;
  contacto_id: number;
  event_id?: string | null;
  event_source_url?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
  gclid?: string | null;
  fbclid?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  landing_page?: string | null;
  current_page?: string | null;
  referrer?: string | null;
  user_agent?: string | null;
  property_id?: number | null;
  property_title?: string | null;
  lead_type?: string | null;
  tokko_status?: string | null;
  created_at?: string;
}

interface Lead {
  id: number;
  nombre: string;
  email: string;
  telefono?: string | null;
  mensaje: string;
  propiedad_id?: number | null;
  fecha_contacto?: string;
  estado?: string | null;
  propiedades?: { id: number; titulo: string } | null;
  lead_attribution?: LeadAttribution | null;
}

const ESTADOS = ['nuevo', 'contactado', 'interesado', 'no_interesado', 'cerrado'] as const;
type Estado = (typeof ESTADOS)[number];

const ESTADO_META: Record<Estado, { label: string; badge: string; dot: string }> = {
  nuevo: { label: 'Nuevo', badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  contactado: { label: 'Contactado', badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  interesado: { label: 'Interesado', badge: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-500' },
  no_interesado: { label: 'No interesado', badge: 'bg-gray-100 text-gray-600 border-gray-200', dot: 'bg-gray-400' },
  cerrado: { label: 'Cerrado', badge: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500' },
};

const DEFAULT_BADGE = 'bg-white text-gray-700 border-gray-200';

const getEstadoMeta = (estado?: string | null) => ESTADO_META[(estado || 'nuevo') as Estado];

const AttrRow: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <div className="flex justify-between gap-3">
    <span className="text-gray-400 shrink-0">{label}</span>
    <span className="text-gray-700 text-right truncate">{value || '—'}</span>
  </div>
);

const Leads: React.FC = () => {
  const { showToast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('todos');
  const [canalFiltro, setCanalFiltro] = useState<string>('todos');
  const [orden, setOrden] = useState<'recientes' | 'antiguos'>('recientes');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const getAuthHeaders = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {};
    } catch {
      return {};
    }
  };

  const fetchLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await axios.get(`${API_URL}/contactos`, { headers });
      setLeads(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('No se pudieron cargar los leads. Verificá que el backend esté corriendo y accesible.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getCanal = (lead: Lead) => lead.lead_attribution?.utm_source || 'Directo / orgánico';

  const canales = useMemo(() => {
    return Array.from(new Set(leads.map(getCanal))).sort();
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const term = search.trim().toLowerCase();
    const result = leads.filter((l) => {
      const matchesSearch =
        !term ||
        [l.nombre, l.email, l.telefono, l.mensaje, l.propiedades?.titulo]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(term));
      const matchesEstado = estadoFiltro === 'todos' || (l.estado || 'nuevo') === estadoFiltro;
      const matchesCanal = canalFiltro === 'todos' || getCanal(l) === canalFiltro;
      return matchesSearch && matchesEstado && matchesCanal;
    });
    return [...result].sort((a, b) => {
      const da = new Date(a.fecha_contacto || 0).getTime();
      const db = new Date(b.fecha_contacto || 0).getTime();
      return orden === 'recientes' ? db - da : da - db;
    });
  }, [leads, search, estadoFiltro, canalFiltro, orden]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ESTADOS.forEach((e) => { counts[e] = 0; });
    leads.forEach((l) => {
      const e = l.estado || 'nuevo';
      counts[e] = (counts[e] || 0) + 1;
    });
    return counts;
  }, [leads]);

  const canalData = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((l) => {
      const c = getCanal(l);
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([canal, total]) => ({ canal, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [leads]);

  const dailyData = useMemo(() => {
    const map: Record<string, number> = {};
    const days: { key: string; label: string; total: number }[] = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      map[key] = 0;
      days.push({ key, label: d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' }), total: 0 });
    }
    leads.forEach((l) => {
      if (!l.fecha_contacto) return;
      const key = new Date(l.fecha_contacto).toISOString().slice(0, 10);
      if (key in map) map[key] += 1;
    });
    return days.map((d) => ({ ...d, total: map[d.key] }));
  }, [leads]);

  const handleEstadoChange = async (lead: Lead, nuevoEstado: string) => {
    const previous = lead.estado;
    setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, estado: nuevoEstado } : l)));
    setSelectedLead((prev) => (prev && prev.id === lead.id ? { ...prev, estado: nuevoEstado } : prev));
    try {
      const headers = await getAuthHeaders();
      await axios.patch(`${API_URL}/contactos/${lead.id}/estado`, { estado: nuevoEstado }, { headers });
      showToast('Estado actualizado', 'success');
    } catch {
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, estado: previous } : l)));
      setSelectedLead((prev) => (prev && prev.id === lead.id ? { ...prev, estado: previous } : prev));
      showToast('No se pudo actualizar el estado', 'error');
    }
  };

  const handleDelete = async (lead: Lead) => {
    try {
      const headers = await getAuthHeaders();
      await axios.delete(`${API_URL}/contactos/${lead.id}`, { headers });
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      setSelectedLead((prev) => (prev && prev.id === lead.id ? null : prev));
      showToast('Lead eliminado', 'success');
    } catch {
      showToast('No se pudo eliminar el lead', 'error');
    }
  };

  const formatFecha = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#022550] font-poppins">Leads</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Consultas recibidas desde el sitio y su seguimiento comercial.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchLeads}
          className="border-[#022550] text-[#022550] hover:bg-[#022550] hover:text-white self-start sm:self-auto"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualizar
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">{error}</div>
      )}

      {/* Stat cards por estado, clickeables como filtro rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => setEstadoFiltro('todos')}
          className={`text-left bg-white rounded-xl border p-4 transition-all ${
            estadoFiltro === 'todos' ? 'border-[#022550] shadow-sm' : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="text-2xl font-bold text-[#022550]">{leads.length}</div>
          <div className="text-xs text-gray-500 mt-1">Total</div>
        </button>
        {ESTADOS.map((estado) => (
          <button
            type="button"
            key={estado}
            onClick={() => setEstadoFiltro(estado)}
            className={`text-left bg-white rounded-xl border p-4 transition-all ${
              estadoFiltro === estado ? 'border-[#022550] shadow-sm' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${ESTADO_META[estado].dot}`} />
              <span className="text-2xl font-bold text-gray-800">{statusCounts[estado] || 0}</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">{ESTADO_META[estado].label}</div>
          </button>
        ))}
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Leads por canal</CardTitle>
          </CardHeader>
          <CardContent>
            {canalData.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">Todavía no hay datos suficientes.</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={canalData} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="canal" width={110} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#ec520b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Leads por día (últimos 14 días)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyData} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={1} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="total" fill="#022550" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center bg-white border border-gray-200 rounded-xl p-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por nombre, email, teléfono o mensaje..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-gray-300"
          />
        </div>
        <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
          <SelectTrigger className="w-full sm:w-[160px] border-gray-300">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="todos">Todos los estados</SelectItem>
              {ESTADOS.map((e) => (
                <SelectItem key={e} value={e}>{ESTADO_META[e].label}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={canalFiltro} onValueChange={setCanalFiltro}>
          <SelectTrigger className="w-full sm:w-[180px] border-gray-300">
            <SelectValue placeholder="Canal" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="todos">Todos los canales</SelectItem>
              {canales.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={orden} onValueChange={(v) => setOrden(v as 'recientes' | 'antiguos')}>
          <SelectTrigger className="w-full sm:w-[150px] border-gray-300">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="recientes">Más recientes</SelectItem>
              <SelectItem value="antiguos">Más antiguos</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-400">Cargando leads...</div>
      ) : filteredLeads.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
          <p className="text-gray-500">No hay leads que coincidan con los filtros.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="hidden md:grid grid-cols-[1.4fr_1.4fr_1fr_0.9fr_1.1fr_auto] gap-3 px-4 py-2.5 bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wide border-b border-gray-200">
            <span>Contacto</span>
            <span>Propiedad</span>
            <span>Canal</span>
            <span>Fecha</span>
            <span>Estado</span>
            <span></span>
          </div>
          <div className="divide-y divide-gray-100">
            {filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className="grid grid-cols-1 md:grid-cols-[1.4fr_1.4fr_1fr_0.9fr_1.1fr_auto] gap-2 md:gap-3 px-4 py-3 items-center hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => setSelectedLead(lead)}
              >
                <div>
                  <div className="font-medium text-gray-800 text-sm">{lead.nombre}</div>
                  <div className="text-xs text-gray-500">{lead.email}</div>
                </div>
                <div className="text-sm text-gray-600 truncate">{lead.propiedades?.titulo || '—'}</div>
                <div className="text-xs text-gray-500">{getCanal(lead)}</div>
                <div className="text-xs text-gray-500">{formatFecha(lead.fecha_contacto)}</div>
                <div onClick={(e) => e.stopPropagation()}>
                  <Select value={lead.estado || 'nuevo'} onValueChange={(v) => handleEstadoChange(lead, v)}>
                    <SelectTrigger className={`h-8 text-xs border ${getEstadoMeta(lead.estado)?.badge || DEFAULT_BADGE}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {ESTADOS.map((e) => (
                          <SelectItem key={e} value={e}>{ESTADO_META[e].label}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }}
                    className="text-gray-400 hover:text-[#022550]"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detalle del lead */}
      <Sheet open={!!selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)}>
        <SheetContent className="sm:max-w-lg w-full overflow-y-auto">
          {selectedLead && (
            <>
              <SheetHeader>
                <SheetTitle className="text-[#022550] font-poppins">{selectedLead.nombre}</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-5">
                <Select
                  value={selectedLead.estado || 'nuevo'}
                  onValueChange={(v) => handleEstadoChange(selectedLead, v)}
                >
                  <SelectTrigger className={`border ${getEstadoMeta(selectedLead.estado)?.badge || DEFAULT_BADGE}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {ESTADOS.map((e) => (
                        <SelectItem key={e} value={e}>{ESTADO_META[e].label}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Mail className="h-4 w-4 text-[#ec520b] shrink-0" />
                    <a href={`mailto:${selectedLead.email}`} className="hover:underline truncate">{selectedLead.email}</a>
                  </div>
                  {selectedLead.telefono && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Phone className="h-4 w-4 text-[#ec520b] shrink-0" />
                      <a
                        href={`https://wa.me/${selectedLead.telefono.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {selectedLead.telefono}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="h-4 w-4 text-[#ec520b] shrink-0" />
                    {formatFecha(selectedLead.fecha_contacto)}
                  </div>
                  {selectedLead.propiedades?.titulo && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Tag className="h-4 w-4 text-[#ec520b] shrink-0" />
                      <span className="truncate">{selectedLead.propiedades.titulo}</span>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Mensaje</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap">
                    {selectedLead.mensaje}
                  </p>
                </div>

                {selectedLead.lead_attribution && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                      Origen / atribución
                    </h4>
                    <div className="space-y-1.5 text-xs bg-gray-50 rounded-lg p-3">
                      <AttrRow label="Canal (utm_source)" value={selectedLead.lead_attribution.utm_source} />
                      <AttrRow label="Medio (utm_medium)" value={selectedLead.lead_attribution.utm_medium} />
                      <AttrRow label="Campaña" value={selectedLead.lead_attribution.utm_campaign} />
                      <AttrRow label="Contenido" value={selectedLead.lead_attribution.utm_content} />
                      <AttrRow label="Página de origen" value={selectedLead.lead_attribution.landing_page} />
                      <AttrRow label="Referrer" value={selectedLead.lead_attribution.referrer} />
                      <AttrRow label="Click ID Meta (fbclid)" value={selectedLead.lead_attribution.fbclid ? 'Sí' : 'No'} />
                      <AttrRow label="Click ID Google (gclid)" value={selectedLead.lead_attribution.gclid ? 'Sí' : 'No'} />
                    </div>
                  </div>
                )}

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Eliminar lead
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar este lead?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción no se puede deshacer. Se va a borrar el contacto y toda su información de atribución.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(selectedLead)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Eliminar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Leads;
