// Contrato con /api/admin/* del backend.
import { apiClient } from '@/lib/apiClient';

export const PIPELINE_STATUSES = ['nuevo', 'contactado', 'visita', 'cerrado', 'descartado'] as const;
export type PipelineStatus = (typeof PIPELINE_STATUSES)[number];

export const STATUS_LABELS: Record<PipelineStatus, string> = {
  nuevo: 'Nuevo',
  contactado: 'Contactado',
  visita: 'Visita',
  cerrado: 'Cerrado',
  descartado: 'Descartado',
};

export const WHATSAPP_SOURCE = 'whatsapp-click';

export const sourceLabel = (source: string) => {
  if (source === WHATSAPP_SOURCE) return 'Clic de WhatsApp';
  if (source === 'directo') return 'Directo / orgánico';
  return source;
};

export interface LeadProperty {
  id: number | null;
  title: string;
  slug: string | null;
}

export interface AdminLead {
  key: string;
  id: number;
  kind: 'form' | 'whatsapp';
  source: string;
  status: PipelineStatus;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  property: LeadProperty | null;
  page: string | null;
  utm: {
    source: string | null;
    medium: string | null;
    campaign: string | null;
    content: string | null;
    term: string | null;
  };
  attribution: {
    landing_page: string | null;
    referrer: string | null;
    has_fbclid: boolean;
    has_gclid: boolean;
  } | null;
  note: string | null;
  created_at: string | null;
}

export interface AdminFeatures {
  whatsapp_clicks: boolean;
  lead_notes: boolean;
}

export interface LeadsResponse {
  items: AdminLead[];
  truncated: boolean;
  features: AdminFeatures;
}

export interface LeadWindow {
  total: number;
  form: number;
  whatsapp: number;
  by_source: { source: string; count: number }[];
  by_utm: {
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    count: number;
  }[];
}

export interface AdminStats {
  generated_at: string;
  properties: {
    active_total: number;
    featured: number;
    by_operation: { operation: string; count: number }[];
  };
  leads: {
    last_7_days: LeadWindow;
    last_30_days: LeadWindow;
    without_reply: number;
    latest: AdminLead[];
  };
  features: AdminFeatures;
}

export interface SyncStatus {
  last_run: {
    at: string;
    status: 'ok' | 'failed';
    duration_seconds: number | null;
    synced: number | null;
    errors: number | null;
    total: number | null;
    error_code: string | null;
  } | null;
  last_success_at: string | null;
  failed_tokko_ids: number[];
  failures_24h: { count: number; items: { at: string; code: string | null }[] };
  next_run_at: string | null;
}

export interface LeadRange {
  from?: string;
  to?: string;
}

export interface LeadUpdate {
  estado?: PipelineStatus;
  nota?: string | null;
}

export const fetchAdminStats = async () => (await apiClient.get<AdminStats>('/admin/stats')).data;

export const fetchSyncStatus = async () =>
  (await apiClient.get<SyncStatus>('/admin/sync-status')).data;

export const fetchAdminLeads = async ({ from, to }: LeadRange = {}) =>
  (await apiClient.get<LeadsResponse>('/admin/leads', {
    params: { from: from || undefined, to: to || undefined },
  })).data;

export const patchAdminLead = async (lead: Pick<AdminLead, 'kind' | 'id'>, update: LeadUpdate) =>
  (await apiClient.patch<AdminLead>(`/admin/leads/${lead.kind}/${lead.id}`, update)).data;
