export interface LocatedProperty {
  direccion?: string | null;
  // La API actual no envía el campo: ausente equivale a dirección exacta.
  direccionAproximada?: boolean;
  ubicaciones?: { ciudad?: string | null; barrio?: string | null } | null;
}

export const APPROXIMATE_RADIUS_M = 500;
// Paso de ~0,004° (~450 m): el centro queda a menos de ~300 m del punto real,
// así el círculo de 500 m lo contiene sin señalarlo.
const GRID_DEGREES = 0.004;

export function getPublicLocation(property: LocatedProperty): string {
  const { ciudad, barrio } = property.ubicaciones ?? {};
  const street = property.direccionAproximada === true ? null : property.direccion;
  return [street, ciudad, barrio].filter(Boolean).join(', ') || 'Ubicación a consultar';
}

export function approximateCoordinates(latitude: number, longitude: number): [number, number] {
  const snap = (value: number) => Number((Math.round(value / GRID_DEGREES) * GRID_DEGREES).toFixed(3));
  return [snap(Number(latitude)), snap(Number(longitude))];
}
