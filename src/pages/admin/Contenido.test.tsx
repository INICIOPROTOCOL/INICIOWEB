import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONTENT } from '@/content/defaults';
import { SECTIONS } from '@/content/sections';
import Contenido from './Contenido';

const api = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), post: vi.fn() }));
vi.mock('@/lib/apiClient', () => ({ apiClient: api }));
vi.mock('@/lib/uploadImage', () => ({ uploadSiteImage: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const respond = () =>
  api.get.mockImplementation(async (url: string) => {
    if (url.endsWith('/history')) return { data: [] };
    const match = url.match(/^\/admin\/contenido\/(.+)$/);
    if (match) return { data: { data: DEFAULT_CONTENT[match[1] as keyof typeof DEFAULT_CONTENT] } };
    return { data: url === '/contenido' ? { sections: {} } : [] };
  });

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <Contenido />
      </MemoryRouter>
    </QueryClientProvider>,
  );

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe('Contenido', () => {
  it('abre el formulario y la vista previa de todas las secciones', async () => {
    respond();
    renderPage();
    for (const section of SECTIONS) {
      fireEvent.click(screen.getByRole('button', { name: section.label }));
      await screen.findByRole('button', { name: 'Publicar' });
      expect(screen.getByText('Vista previa')).toBeTruthy();
    }
  });

  it('publica el borrador y muestra los errores del servidor', async () => {
    respond();
    api.put.mockImplementation(async (_url: string, body: { data: unknown }) => ({ data: { data: body.data } }));
    renderPage();
    const title = await screen.findByLabelText('Título');
    fireEvent.change(title, { target: { value: 'Nuevo título' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith('/admin/contenido/home.hero', {
        data: { ...DEFAULT_CONTENT['home.hero'], title: 'Nuevo título' },
      }),
    );

    api.put.mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: { message: 'Revisá', fields: [{ path: 'subtitle', message: 'Muy largo.' }] } } },
    });
    await waitFor(() => expect((screen.getByRole('button', { name: 'Publicar' }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    expect(await screen.findByText('Muy largo.')).toBeTruthy();
  });

  it('si no puede cargar lo publicado no deja publicar', async () => {
    api.get.mockRejectedValue(new Error('sin red'));
    renderPage();
    expect(await screen.findByText('No se pudo cargar esta sección.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Publicar' })).toBeNull();
  });
});
