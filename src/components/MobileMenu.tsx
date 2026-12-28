import { Link, NavLink } from 'react-router-dom';
import { Brand, LINKS, linkClass } from '@/components/navbarParts';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { SERVICE_LINKS } from '@/content/navigation';
import { cn } from '@/lib/utils';

const MobileMenu = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const close = () => onOpenChange(false);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-[85vw] max-w-sm flex-col gap-0 border-0 bg-brand-navy p-0 font-site text-white">
        <SheetTitle className="sr-only">Menú</SheetTitle>
        <SheetDescription className="sr-only">Navegación del sitio</SheetDescription>
        <div className="border-b border-white/15 p-4">
          <Brand onClick={close} />
        </div>
        <nav aria-label="Principal" className="flex-1 overflow-y-auto p-3">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={close} className={(s) => cn(linkClass(s), 'min-h-[3rem] text-base')}>
              {link.label}
            </NavLink>
          ))}
          <p className="px-3 pb-1 pt-4 text-eyebrow font-bold uppercase text-brand-orange-300">Servicios</p>
          {SERVICE_LINKS.map((service) => (
            <Link key={service.to} to={service.to} onClick={close} className="flex min-h-touch items-center rounded-control px-3 text-sm text-white/90 hover:bg-white/10">
              {service.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/15 p-4" onClick={close}>
          <WhatsAppButton location="navbar_mobile" message="Hola, quiero información sobre sus servicios" className="w-full">
            Contactar por WhatsApp
          </WhatsAppButton>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
