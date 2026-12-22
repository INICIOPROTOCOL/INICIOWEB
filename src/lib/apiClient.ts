import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabaseClient';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
export const ADMIN_LOGIN_PATH = '/admin/login';
export const FORBIDDEN_MESSAGE = 'Tu usuario no tiene permisos de administrador';

type RetriableConfig = InternalAxiosRequestConfig & { _authRetried?: boolean };

export const apiClient = axios.create({ baseURL: API_URL });

apiClient.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

// Un solo refresh en curso: varias requests con 401 a la vez comparten el resultado.
let refreshInFlight: Promise<boolean> | null = null;

const refreshOnce = () => {
  refreshInFlight ??= supabase.auth
    .refreshSession()
    .then(({ data, error }) => !error && Boolean(data.session))
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

const endSession = async () => {
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } finally {
    if (window.location.pathname !== ADMIN_LOGIN_PATH) {
      window.location.assign(ADMIN_LOGIN_PATH);
    }
  }
};

apiClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const status = error.response?.status;
  const config = error.config as RetriableConfig | undefined;

  if (status === 401 && config) {
    if (!config._authRetried) {
      config._authRetried = true;
      if (await refreshOnce()) return apiClient(config);
    }
    await endSession();
  } else if (status === 403) {
    toast.error(FORBIDDEN_MESSAGE, { id: 'api-forbidden' });
  }

  return Promise.reject(error);
});
