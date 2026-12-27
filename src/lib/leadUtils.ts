import { AdminLead, STATUS_LABELS, sourceLabel } from '@/lib/adminApi';

/**
 * Lleva un teléfono argentino escrito a mano al formato de wa.me (549 + 10 dígitos).
 * Acepta 0 de larga distancia y 15 de celular. Si no lo puede interpretar, null.
 */
export const toWhatsappNumber = (phone?: string | null): string | null => {
  if (!phone) return null;
  const international = phone.trim().startsWith('+');
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);

  if (digits.startsWith('54')) digits = digits.slice(2).replace(/^9/, '');
  else if (international) return digits.length >= 8 && digits.length <= 15 ? digits : null;

  digits = digits.replace(/^0/, '');
  if (digits.length === 12) {
    // Característica (2 a 4 dígitos) + 15 + número.
    const area = [2, 3, 4].find((n) => digits.slice(n, n + 2) === '15');
    if (area) digits = digits.slice(0, area) + digits.slice(area + 2);
  }
  return digits.length === 10 ? `549${digits}` : null;
};

export const buildWhatsappLink = (lead: Pick<AdminLead, 'name' | 'phone' | 'property'>): string | null => {
  const number = toWhatsappNumber(lead.phone);
  if (!number) return null;
  const firstName = lead.name?.trim().split(/\s+/)[0];
  const greeting = firstName ? `Hola ${firstName}` : 'Hola';
  const about = lead.property
    ? `tu consulta sobre la propiedad "${lead.property.title}"`
    : 'tu consulta';
  const message = `${greeting}, te escribo de Inicio Inmobiliaria por ${about}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

export interface LeadFilters {
  search: string;
  property: string;
  source: string;
}

export const EMPTY_FILTERS: LeadFilters = { search: '', property: '', source: '' };

export const filterLeads = (leads: AdminLead[], { search, property, source }: LeadFilters) => {
  const term = search.trim().toLowerCase();
  return leads.filter((lead) => {
    if (property && lead.property?.title !== property) return false;
    if (source && lead.source !== source) return false;
    if (!term) return true;
    return [lead.name, lead.email, lead.phone, lead.message, lead.note, lead.property?.title]
      .some((value) => value?.toLowerCase().includes(term));
  });
};

const csvCell = (value: unknown) => {
  let text = value === null || value === undefined ? '' : String(value);
  // Evita que Excel interprete texto de un visitante como fórmula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

/** Separador ";" (Excel en español); el BOM se agrega al descargar. */
export const leadsToCsv = (leads: AdminLead[]) => {
  const header = [
    'Fecha', 'Tipo', 'Origen', 'Estado', 'Nombre', 'Email', 'Teléfono', 'Propiedad',
    'Mensaje', 'utm_source', 'utm_medium', 'utm_campaign', 'Página', 'Nota',
  ];
  const rows = leads.map((l) => [
    l.created_at, l.kind === 'form' ? 'Formulario' : 'WhatsApp', sourceLabel(l.source),
    STATUS_LABELS[l.status], l.name, l.email, l.phone, l.property?.title,
    l.message, l.utm.source, l.utm.medium, l.utm.campaign, l.page, l.note,
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n');
};

export const downloadCsv = (filename: string, csv: string) => {
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
