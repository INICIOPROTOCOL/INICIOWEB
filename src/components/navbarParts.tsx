import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export const LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/propiedades', label: 'Propiedades' },
  { to: '/nuestros-servicios', label: 'Servicios' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export const Brand = ({ onClick }: { onClick?: () => void }) => (
  <Link to="/" onClick={onClick} className="flex min-h-touch items-center gap-3">
    <img src="/logo_grande_fondo_azul.svg" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
    <span className="flex flex-col leading-tight">
      <span className="font-poppins text-lg font-bold tracking-wide text-brand-orange">INICIO</span>
      <span className="text-[11px] text-white">NEGOCIOS INMOBILIARIOS</span>
    </span>
  </Link>
);

export const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-touch items-center rounded-control px-3 text-sm font-semibold text-white transition-colors hover:bg-white/10',
    isActive && 'bg-white/15',
  );
