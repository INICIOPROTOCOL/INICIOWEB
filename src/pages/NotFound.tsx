import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import WhatsAppButton from '@/components/layout/WhatsAppButton';

const NotFound = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    console.warn('404:', pathname);
  }, [pathname]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-brand-navy-50 px-gutter py-section text-center">
      <p aria-hidden="true" className="font-poppins text-display font-bold text-brand-orange-600">404</p>
      <h1 className="mt-2 font-poppins text-h2 font-bold text-brand-navy">No encontramos esta página</h1>
      <p className="mt-3 max-w-md text-ink-muted">Puede que la dirección haya cambiado o que la propiedad ya no esté publicada.</p>
      <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
        <Link to="/propiedades" className="inline-flex min-h-touch items-center justify-center rounded-control bg-brand-orange-600 px-6 font-semibold text-white hover:bg-brand-orange-700">
          Ver propiedades
        </Link>
        <Link to="/" className="inline-flex min-h-touch items-center justify-center rounded-control border-2 border-brand-navy px-6 font-semibold text-brand-navy">
          Volver al inicio
        </Link>
      </div>
      <WhatsAppButton location="not_found" className="mt-3 w-full max-w-md sm:w-auto" />
    </div>
  );
};

export default NotFound;
