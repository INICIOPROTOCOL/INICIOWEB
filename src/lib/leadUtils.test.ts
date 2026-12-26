import { describe, expect, it, vi } from 'vitest';
import { AdminLead } from './adminApi';
import { EMPTY_FILTERS, buildWhatsappLink, filterLeads, leadsToCsv, toWhatsappNumber } from './leadUtils';

// adminApi importa el cliente HTTP, que necesita las variables de Supabase.
vi.mock('@/lib/apiClient', () => ({ apiClient: {} }));

const lead = (over: Partial<AdminLead> = {}): AdminLead => ({
  key: 'form-1', id: 1, kind: 'form', source: 'google', status: 'nuevo',
  name: 'Ana Perez', email: 'ana@example.com', phone: '351 515-5669', message: 'Hola',
  property: { id: 7, title: 'Casa en Saldán', slug: 'casa' }, page: null,
  utm: { source: 'google', medium: null, campaign: null, content: null, term: null },
  attribution: null, note: null, created_at: '2026-12-20T12:00:00.000Z', ...over,
});

describe('toWhatsappNumber', () => {
  it.each([
    ['351 515-5669', '5493515155669'],
    ['0351 15 515-5669', '5493515155669'],
    ['+54 9 351 515 5669', '5493515155669'],
    ['+54 351 5155669', '5493515155669'],
    ['00 54 9 11 2345 6789', '5491123456789'],
    ['011 15 2345 6789', '5491123456789'],
    ['+598 99 123 456', '59899123456'],
  ])('%s → %s', (input, expected) => expect(toWhatsappNumber(input)).toBe(expected));

  it('devuelve null si no se puede interpretar', () => {
    for (const phone of ['', null, '12345', 'sin telefono']) expect(toWhatsappNumber(phone)).toBeNull();
  });
});

describe('buildWhatsappLink', () => {
  it('precarga el nombre y la propiedad', () => {
    const link = new URL(buildWhatsappLink(lead())!);
    expect(link.pathname).toBe('/5493515155669');
    expect(link.searchParams.get('text')).toBe(
      'Hola Ana, te escribo de Inicio Inmobiliaria por tu consulta sobre la propiedad "Casa en Saldán".',
    );
  });

  it('funciona sin propiedad y no arma link sin teléfono', () => {
    expect(decodeURIComponent(buildWhatsappLink(lead({ property: null }))!)).toContain('por tu consulta.');
    expect(buildWhatsappLink(lead({ phone: null }))).toBeNull();
  });
});

describe('filterLeads y leadsToCsv', () => {
  const items = [
    lead(),
    lead({ key: 'whatsapp-2', kind: 'whatsapp', source: 'whatsapp-click', name: null, property: null }),
  ];

  it('filtra por propiedad, origen y texto', () => {
    expect(filterLeads(items, EMPTY_FILTERS)).toHaveLength(2);
    expect(filterLeads(items, { ...EMPTY_FILTERS, property: 'Casa en Saldán' })).toEqual([items[0]]);
    expect(filterLeads(items, { ...EMPTY_FILTERS, source: 'whatsapp-click' })).toEqual([items[1]]);
    expect(filterLeads(items, { ...EMPTY_FILTERS, search: 'perez' })).toEqual([items[0]]);
  });

  it('escapa comillas y neutraliza fórmulas', () => {
    const csv = leadsToCsv([lead({ name: '=HYPERLINK("x")', message: 'dijo "hola"; chau' })]);
    const [header, row] = csv.split('\r\n');
    expect(header.split(';')).toHaveLength(14);
    expect(row).toContain('"\'=HYPERLINK(""x"")"');
    expect(row).toContain('"dijo ""hola""; chau"');
  });
});
