import type { Property } from '@/types/property';
import { capitalizeAndFixAccent } from '@/utils/capitalize';

export const SORT_OPTIONS = [
  { value: 'relevancia', label: 'Relevancia' },
  { value: 'recientes', label: 'Más recientes' },
  { value: 'precio_asc', label: 'Precio: menor a mayor' },
  { value: 'precio_desc', label: 'Precio: mayor a menor' },
];

// Nombres de los parametros de la URL. operacion, tipo y ubicacion ya existian.
export const FILTER_KEYS = ['operacion', 'tipo', 'ubicacion', 'habitaciones', 'min', 'max'] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type Filters = Record<FilterKey, string> & { orden: string };
export type Option = { value: string; label: string; count: number };

const NUMERIC: FilterKey[] = ['operacion', 'tipo', 'habitaciones', 'min', 'max'];

/** La URL la puede escribir cualquiera: lo que no sea valido se ignora. */
export function readFilters(params: URLSearchParams): Filters {
  const filters = { orden: 'relevancia' } as Filters;
  for (const key of FILTER_KEYS) {
    const value = (params.get(key) ?? '').trim();
    filters[key] = NUMERIC.includes(key) && !(Number(value) > 0) ? '' : value;
  }
  const orden = params.get('orden');
  if (orden && SORT_OPTIONS.some((o) => o.value === orden)) filters.orden = orden;
  return filters;
}

export function writeFilters(current: URLSearchParams, changes: Partial<Filters>) {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(changes)) {
    if (!value || (key === 'orden' && value === 'relevancia')) next.delete(key);
    else next.set(key, value);
  }
  return next;
}

type Operation = NonNullable<Property['operaciones_propiedad']>[number];
const operationId = (op: Operation) => op.tipo_operacion?.id ?? op.tipo_operacion_id;
// El id 4 ("Venta" en el panel) se muestra como "Compra" al publico.
const operationLabel = (op: Operation) =>
  operationId(op) === 4 ? 'Compra' : capitalizeAndFixAccent(op.tipo_operacion?.nombre);

export function filterProperties(properties: Property[], f: Filters) {
  const matches = properties.filter((p) => {
    // Operacion y precio tienen que cumplirse en la misma publicacion.
    const needsOperation = f.operacion || f.min || f.max;
    const operationOk =
      !needsOperation ||
      (p.operaciones_propiedad ?? []).some((op) => {
        const price = Number(op.precio);
        return (
          (!f.operacion || operationId(op) === Number(f.operacion)) &&
          (!f.min || price >= Number(f.min)) &&
          (!f.max || price <= Number(f.max))
        );
      });
    return (
      operationOk &&
      (!f.tipo || p.tipos_propiedad?.id === Number(f.tipo)) &&
      (!f.ubicacion || p.ubicaciones?.ciudad === f.ubicacion) &&
      (!f.habitaciones || Number(p.habitaciones ?? 0) >= Number(f.habitaciones))
    );
  });

  // Sin precio queda siempre al final.
  const price = (p: Property, empty: number) => Number(p.operaciones_propiedad?.[0]?.precio) || empty;
  const date = (p: Property) => Date.parse(p.fecha_publicacion ?? '') || 0;
  return matches.sort((a, b) => {
    if (f.orden === 'precio_asc') return price(a, Number.MAX_SAFE_INTEGER) - price(b, Number.MAX_SAFE_INTEGER);
    if (f.orden === 'precio_desc') return price(b, 0) - price(a, 0);
    if (f.orden === 'recientes') return date(b) - date(a);
    return Number(Boolean(b.destacada)) - Number(Boolean(a.destacada));
  });
}

function count(entries: Array<Array<[string, string]>>): Option[] {
  const options = new Map<string, Option>();
  for (const perProperty of entries) {
    for (const [value, label] of new Map(perProperty)) {
      const option = options.get(value) ?? { value, label, count: 0 };
      option.count += 1;
      options.set(value, option);
    }
  }
  return [...options.values()].sort((a, b) => a.label.localeCompare(b.label, 'es'));
}

/** Las opciones salen de las propiedades publicadas: nunca se ofrece algo sin resultados. */
export function filterOptions(properties: Property[]) {
  return {
    operacion: count(
      properties.map((p) =>
        (p.operaciones_propiedad ?? [])
          .filter((op) => operationId(op) && operationLabel(op))
          .map((op): [string, string] => [String(operationId(op)), operationLabel(op)]),
      ),
    ),
    tipo: count(
      properties.map((p): Array<[string, string]> =>
        p.tipos_propiedad ? [[String(p.tipos_propiedad.id), capitalizeAndFixAccent(p.tipos_propiedad.nombre)]] : [],
      ),
    ),
    ubicacion: count(
      properties.map((p): Array<[string, string]> =>
        p.ubicaciones?.ciudad ? [[p.ubicaciones.ciudad, p.ubicaciones.ciudad]] : [],
      ),
    ),
  };
}

export type FilterOptions = ReturnType<typeof filterOptions>;

export function activeFilters(f: Filters, options: FilterOptions) {
  const label = (key: 'operacion' | 'tipo' | 'ubicacion') =>
    options[key].find((o) => o.value === f[key])?.label ?? f[key];
  const money = (value: string) => Number(value).toLocaleString('es-AR');
  const text: Record<FilterKey, string> = {
    operacion: label('operacion'),
    tipo: label('tipo'),
    ubicacion: label('ubicacion'),
    habitaciones: `${f.habitaciones}+ dormitorios`,
    min: `Desde ${money(f.min)}`,
    max: `Hasta ${money(f.max)}`,
  };
  return FILTER_KEYS.filter((key) => f[key]).map((key) => ({ key, label: text[key] }));
}
