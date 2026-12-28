import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { createElement, ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminLead, LeadsResponse } from '@/lib/adminApi';
import { useAdminLeads } from './useAdminLeads';
import { useAdminStats } from './useAdminStats';
import { useSyncStatus } from './useSyncStatus';

const api = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn(), delete: vi.fn() }));
vi.mock('@/lib/apiClient', () => ({ apiClient: api }));

const lead: AdminLead = {
  key: 'form-1', id: 1, kind: 'form', source: 'directo', status: 'nuevo',
  name: 'Ana', email: 'ana@example.com', phone: null, message: 'Hola', property: null, page: null,
  utm: { source: null, medium: null, campaign: null, content: null, term: null },
  attribution: null, note: null, created_at: null,
};
const leads: LeadsResponse = {
  items: [lead], truncated: false, features: { whatsapp_clicks: true, lead_notes: true },
};

const wrapper = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);
};

const renderLeads = async () => {
  api.get.mockResolvedValue({ data: leads });
  const hook = renderHook(() => useAdminLeads(), { wrapper: wrapper() });
  await waitFor(() => expect(hook.result.current.data).toBeDefined());
  return hook;
};

beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

describe('useAdminStats y useSyncStatus', () => {
  it('piden cada uno su endpoint', async () => {
    api.get.mockImplementation(async (url: string) => ({ data: { url } }));
    const { result } = renderHook(() => ({ stats: useAdminStats(), sync: useSyncStatus() }), {
      wrapper: wrapper(),
    });
    await waitFor(() => expect(result.current.sync.data).toBeDefined());
    await waitFor(() => expect(result.current.stats.data).toBeDefined());
    expect(api.get).toHaveBeenCalledWith('/admin/stats');
    expect(api.get).toHaveBeenCalledWith('/admin/sync-status');
  });

  it('exponen el error tras un reintento', async () => {
    api.get.mockRejectedValue(new Error('caido'));
    const { result } = renderHook(() => useAdminStats(), { wrapper: wrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(api.get).toHaveBeenCalledTimes(2);
  });
});

describe('useAdminLeads', () => {
  it('manda el rango de fechas y omite las vacías', async () => {
    api.get.mockResolvedValue({ data: leads });
    renderHook(() => useAdminLeads({ from: '2026-12-01', to: '' }), { wrapper: wrapper() });
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(api.get).toHaveBeenCalledWith('/admin/leads', {
      params: { from: '2026-12-01', to: undefined },
    });
  });

  it('cambia el estado antes de que responda el servidor', async () => {
    const { result } = await renderLeads();
    let resolve!: (value: unknown) => void;
    api.patch.mockReturnValue(new Promise((r) => { resolve = r; }));

    act(() => result.current.update.mutate({ lead, changes: { estado: 'visita' } }));
    await waitFor(() => expect(result.current.data?.items[0].status).toBe('visita'));
    expect(api.patch).toHaveBeenCalledWith('/admin/leads/form/1', { estado: 'visita' });

    await act(async () => resolve({ data: { ...lead, status: 'visita' } }));
    expect(result.current.data?.items[0].status).toBe('visita');
  });

  it('vuelve al estado anterior si el servidor falla', async () => {
    const { result } = await renderLeads();
    api.patch.mockRejectedValue(new Error('500'));
    act(() => result.current.update.mutate({ lead, changes: { estado: 'cerrado' } }));
    await waitFor(() => expect(result.current.update.isError).toBe(true));
    expect(result.current.data?.items[0].status).toBe('nuevo');
  });

  it('borra el lead de formulario y lo saca de la lista', async () => {
    const { result } = await renderLeads();
    api.delete.mockResolvedValue({});
    act(() => result.current.remove.mutate(lead));
    await waitFor(() => expect(result.current.data?.items).toEqual([]));
    expect(api.delete).toHaveBeenCalledWith('/contactos/1');
  });
});
