import { describe, expect, it } from 'vitest';
import type { Property } from '@/types/property';
import { activeFilters, filterOptions, filterProperties, readFilters, writeFilters } from './propertyFilters';

const property = (id: number, extra: Partial<Property>): Property => ({
  id, slug: `p${id}`, titulo: `P${id}`, direccion: '', ...extra,
});
const op = (tipo: number, precio: string) => ({
  precio: precio as unknown as number, moneda: 'USD', tipo_operacion: { id: tipo, nombre: tipo === 1 ? 'Venta' : 'alquiler' },
});
const casa = property(1, {
  habitaciones: 3, tipos_propiedad: { id: 2, nombre: 'casa' },
  ubicaciones: { id: 1, pais: '', provincia: '', ciudad: 'Mendiolaza' },
  operaciones_propiedad: [op(1, '100000')], fecha_publicacion: '2026-01-01',
});
const lote = property(2, {
  tipos_propiedad: { id: 1, nombre: 'terreno' }, destacada: true,
  ubicaciones: { id: 2, pais: '', provincia: '', ciudad: 'Saldan' },
  operaciones_propiedad: [op(1, '30000'), op(2, '500')], fecha_publicacion: '2026-02-01',
});
const sinPrecio = property(3, {});
const all = [casa, lote, sinPrecio];
const ids = (query: string) => filterProperties(all, readFilters(new URLSearchParams(query))).map((p) => p.id);

describe('filtros de propiedades', () => {
  it('filtra por cada parametro de la URL', () => {
    expect(ids('operacion=2')).toEqual([2]);
    expect(ids('tipo=2')).toEqual([1]);
    expect(ids('ubicacion=Saldan')).toEqual([2]);
    expect(ids('habitaciones=2')).toEqual([1]);
    expect(ids('min=50000&max=200000')).toEqual([1]);
  });

  it('exige operacion y precio en la misma publicacion', () => {
    expect(ids('operacion=2&min=10000')).toEqual([]);
  });

  it('ordena y deja sin precio al final', () => {
    expect(ids('')).toEqual([2, 1, 3]);
    expect(ids('orden=precio_asc')).toEqual([2, 1, 3]);
    expect(ids('orden=precio_desc')).toEqual([1, 2, 3]);
    expect(ids('orden=recientes')).toEqual([2, 1, 3]);
  });

  it('ignora valores invalidos en la URL', () => {
    expect(ids('operacion=abc&min=-1&orden=x')).toEqual([2, 1, 3]);
  });

  it('escribe la URL sin parametros vacios', () => {
    const next = writeFilters(new URLSearchParams('tipo=2&utm_source=ig'), { tipo: '', min: '10', orden: 'relevancia' });
    expect(next.toString()).toBe('utm_source=ig&min=10');
  });

  it('arma opciones y etiquetas desde las propiedades', () => {
    const options = filterOptions(all);
    expect(options.operacion).toEqual([
      { value: '2', label: 'Alquiler', count: 1 },
      { value: '1', label: 'Venta', count: 2 },
    ]);
    expect(options.tipo.map((o) => o.label)).toEqual(['Casa', 'Terreno']);
    const filters = readFilters(new URLSearchParams('tipo=1&habitaciones=2'));
    expect(activeFilters(filters, options).map((c) => c.label)).toEqual(['Terreno', '2+ dormitorios']);
  });
});
