import { lazy, Suspense, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Menu } from 'lucide-react';
import Container from '@/components/layout/Container';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { Brand, LINKS, linkClass } from '@/components/navbarParts';
import { SERVICE_LINKS } from '@/content/navigation';
import { cn } from '@/lib/utils';

const MobileMenu = lazy(() => import('@/components/MobileMenu'));

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  if (open && !opened) setOpened(true);

  return (
    <header className="sticky top-0 z-40 bg-brand-navy shadow-card">
      <Container className="flex h-header items-center justify-between">
        <Brand />

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) =>
            link.to === '/nuestros-servicios' ? (
              <div key={link.to} className="group relative">
                <NavLink to={link.to} className={(state) => cn(linkClass(state), 'gap-1')}>
                  {link.label}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </NavLink>
                {/* Se abre con el mouse o al llegar con el teclado. */}
                <ul className="invisible absolute left-0 top-full w-56 rounded-control border border-slate-200 bg-white py-2 opacity-0 shadow-raised transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {SERVICE_LINKS.map((service) => (
                    <li key={service.to}>
                      <Link to={service.to} className="block px-4 py-2.5 text-sm text-ink hover:bg-brand-navy-50">
                        {service.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
                {link.label}
              </NavLink>
            ),
          )}
          <WhatsAppButton location="navbar_desktop" message="Hola, quiero información sobre sus servicios" className="ml-2 px-4 py-2 text-sm">
            WhatsApp
          </WhatsAppButton>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          aria-expanded={open}
          className="flex h-touch w-touch items-center justify-center rounded-control text-white lg:hidden"
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
        {/* El panel se descarga recien al abrirlo por primera vez. */}
        {opened && (
          <Suspense fallback={null}>
            <MobileMenu open={open} onOpenChange={setOpen} />
          </Suspense>
        )}
      </Container>
    </header>
  );
};

export default Navbar;
