import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { contactRejectionMessage } from './contactError';

const httpError = (status: number, data: unknown) => {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('x', 'ERR', config, {}, { status, data, statusText: '', headers: {}, config });
};

describe('contactRejectionMessage', () => {
  it('devuelve el mensaje de un 400', () => {
    expect(contactRejectionMessage(httpError(400, { error: 'El teléfono no es válido.' })))
      .toBe('El teléfono no es válido.');
  });

  it('ignora otros errores para que se reintenten', () => {
    expect(contactRejectionMessage(httpError(500, { error: 'x' }))).toBeNull();
    expect(contactRejectionMessage(httpError(400, {}))).toBeNull();
    expect(contactRejectionMessage(new Error('red'))).toBeNull();
  });
});
