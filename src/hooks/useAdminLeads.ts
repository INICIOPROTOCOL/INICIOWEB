import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AdminLead,
  LeadRange,
  LeadsResponse,
  LeadUpdate,
  fetchAdminLeads,
  patchAdminLead,
} from '@/lib/adminApi';
import { apiClient } from '@/lib/apiClient';
import { ADMIN_STATS_KEY } from '@/hooks/useAdminStats';

export const ADMIN_LEADS_KEY = ['admin', 'leads'] as const;

export const useAdminLeads = (range: LeadRange = {}) => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [...ADMIN_LEADS_KEY, range.from || '', range.to || ''],
    queryFn: () => fetchAdminLeads(range),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: 1,
  });

  const patchCache = (key: string, change: (lead: AdminLead) => AdminLead) =>
    queryClient.setQueriesData<LeadsResponse>({ queryKey: ADMIN_LEADS_KEY }, (data) =>
      data && { ...data, items: data.items.map((l) => (l.key === key ? change(l) : l)) });

  const refreshStats = () => queryClient.invalidateQueries({ queryKey: ADMIN_STATS_KEY });

  const update = useMutation({
    mutationFn: ({ lead, changes }: { lead: AdminLead; changes: LeadUpdate }) =>
      patchAdminLead(lead, changes),
    // El estado cambia al instante; si el servidor falla se vuelve atrás.
    onMutate: async ({ lead, changes }) => {
      await queryClient.cancelQueries({ queryKey: ADMIN_LEADS_KEY });
      if (changes.estado) patchCache(lead.key, (l) => ({ ...l, status: changes.estado! }));
    },
    onError: (_error, { lead, changes }) => {
      if (changes.estado) patchCache(lead.key, (l) => ({ ...l, status: lead.status }));
    },
    onSuccess: (saved) => {
      patchCache(saved.key, () => saved);
      refreshStats();
    },
  });

  // Solo los leads de formulario se pueden borrar (datos personales).
  const remove = useMutation({
    mutationFn: (lead: AdminLead) => apiClient.delete(`/contactos/${lead.id}`),
    onSuccess: (_res, lead) => {
      queryClient.setQueriesData<LeadsResponse>({ queryKey: ADMIN_LEADS_KEY }, (data) =>
        data && { ...data, items: data.items.filter((l) => l.key !== lead.key) });
      refreshStats();
    },
  });

  return { ...query, update, remove };
};
