import axios from 'axios';

/**
 * Mensaje de un 400 de POST /contactos (datos que la persona puede corregir).
 * null para cualquier otro error: esos se reintentan.
 */
export function contactRejectionMessage(error: unknown): string | null {
  if (!axios.isAxiosError(error) || error.response?.status !== 400) return null;
  const message = (error.response.data as { error?: unknown } | undefined)?.error;
  return typeof message === 'string' && message ? message : null;
}
