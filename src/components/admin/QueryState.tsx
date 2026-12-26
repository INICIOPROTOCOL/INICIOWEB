import React from 'react';
import { Button } from '@/components/ui/button';

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Cargando...' }) => (
  <div role="status" className="py-10 text-center text-gray-500">{label}</div>
);

export const ErrorState: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
    <p>{message}</p>
    <Button variant="outline" onClick={onRetry} className="mt-3 h-11 border-red-300 text-red-700">
      Reintentar
    </Button>
  </div>
);

export const MigrationNotice: React.FC<{ show: boolean }> = ({ show }) =>
  show ? (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
      Los clics de WhatsApp y las notas todavía no se están guardando: falta aplicar una
      actualización de la base de datos.
    </div>
  ) : null;
