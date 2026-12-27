import type { ComponentProps } from 'react';
import type PropertyCard from '@/components/PropertyCard';

type CardProperty = ComponentProps<typeof PropertyCard>['property'];

export type Property = Omit<CardProperty, 'tipos_propiedad' | 'operaciones_propiedad'> & {
  fecha_publicacion?: string;
  tipos_propiedad?: { id: number; nombre: string };
  operaciones_propiedad?: Array<{
    precio: number; // el backend lo manda como string (Decimal de Prisma)
    moneda: string;
    tipo_operacion_id?: number;
    tipo_operacion?: { id: number; nombre: string };
  }>;
};
