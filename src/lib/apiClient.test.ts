import { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { apiClient, ADMIN_LOGIN_PATH, FORBIDDEN_MESSAGE } from './apiClient';

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  refreshSession: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('@/lib/supabaseClient', () => ({ supabase: { auth } }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const session = (token: string) => ({ data: { session: { access_token: token } }, error: null });
const noSession = { data: { session: null }, error: null };

// Adapter falso: responde los status en orden y registra el Authorization de cada intento.
const respondWith = (...statuses: number[]) => {
  const sent: (string | undefined)[] = [];
  apiClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    sent.push(AxiosHeaders.from(config.headers).get('Authorization') as string | undefined);
    const status = statuses.shift() ?? 200;
    const response = { data: { status }, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('fail', undefined, config, null, response);
    return response;
  };
  return sent;
};

describe('apiClient', () => {
  const assign = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal('location', { pathname: '/admin/leads', assign });
    auth.getSession.mockResolvedValue(session('token-1'));
    auth.signOut.mockResolvedValue({ error: null });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('adjunta el token de la sesion actual', async () => {
    const sent = respondWith(200);
    await apiClient.get('/contactos');
    expect(sent).toEqual(['Bearer token-1']);
  });

  it('no manda Authorization sin sesion', async () => {
    auth.getSession.mockResolvedValue(noSession);
    const sent = respondWith(200);
    await apiClient.get('/propiedades');
    expect(sent).toEqual([undefined]);
  });

  it('ante 401 refresca la sesion y reintenta una vez con el token nuevo', async () => {
    auth.refreshSession.mockImplementation(async () => {
      auth.getSession.mockResolvedValue(session('token-2'));
      return session('token-2');
    });
    const sent = respondWith(401, 200);

    const res = await apiClient.post('/tipos', { nombre: 'Casa' });

    expect(res.status).toBe(200);
    expect(sent).toEqual(['Bearer token-1', 'Bearer token-2']);
    expect(auth.refreshSession).toHaveBeenCalledTimes(1);
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(assign).not.toHaveBeenCalled();
  });

  it('si el reintento tambien da 401 cierra sesion y redirige al login', async () => {
    auth.refreshSession.mockResolvedValue(session('token-2'));
    const sent = respondWith(401, 401, 200);

    await expect(apiClient.get('/contactos')).rejects.toMatchObject({ response: { status: 401 } });

    expect(sent).toHaveLength(2);
    expect(auth.refreshSession).toHaveBeenCalledTimes(1);
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledWith(ADMIN_LOGIN_PATH);
  });

  it('si el refresh falla cierra sesion sin reintentar', async () => {
    auth.refreshSession.mockResolvedValue({ ...noSession, error: new Error('refresh') });
    const sent = respondWith(401);

    await expect(apiClient.get('/contactos')).rejects.toBeInstanceOf(AxiosError);

    expect(sent).toHaveLength(1);
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledWith(ADMIN_LOGIN_PATH);
  });

  it('varios 401 simultaneos comparten un unico refresh', async () => {
    auth.refreshSession.mockResolvedValue(session('token-2'));
    respondWith(401, 401, 200, 200);

    await Promise.all([apiClient.get('/tipos'), apiClient.get('/ubicaciones')]);

    expect(auth.refreshSession).toHaveBeenCalledTimes(1);
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it('ante 403 muestra el toast de permisos y no cierra sesion', async () => {
    respondWith(403);

    await expect(apiClient.delete('/tipos/1')).rejects.toBeInstanceOf(AxiosError);

    expect(toast.error).toHaveBeenCalledWith(FORBIDDEN_MESSAGE, expect.anything());
    expect(auth.refreshSession).not.toHaveBeenCalled();
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});
