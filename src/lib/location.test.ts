import { describe, expect, it } from 'vitest';
import { approximateCoordinates, getPublicLocation } from './location';

const property = { direccion: 'Calle Falsa 123', ubicaciones: { ciudad: 'Mendiolaza', barrio: 'El Talar' } };

describe('getPublicLocation', () => {
  it('muestra la calle si la API no envía direccionAproximada', () => {
    expect(getPublicLocation(property)).toBe('Calle Falsa 123, Mendiolaza, El Talar');
  });

  it('oculta la calle si la dirección es aproximada', () => {
    expect(getPublicLocation({ ...property, direccionAproximada: true })).toBe('Mendiolaza, El Talar');
  });

  it('no recurre a la calle cuando falta la ubicación', () => {
    expect(getPublicLocation({ direccion: 'Calle Falsa 123', direccionAproximada: true })).toBe('Ubicación a consultar');
  });
});

describe('approximateCoordinates', () => {
  it('desplaza el centro sin dejar el punto real fuera del radio', () => {
    const [lat, lng] = approximateCoordinates(-31.26789, -64.30123);
    const meters = Math.hypot((lat + 31.26789) * 111_000, (lng + 64.30123) * 95_000);
    expect(meters).toBeLessThan(400);
    expect([lat, lng]).not.toEqual([-31.26789, -64.30123]);
  });
});
