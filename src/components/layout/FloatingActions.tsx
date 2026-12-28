import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronUp, MessageCircle } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { waHref, WA_GENERAL } from '@/lib/contact';
import { trackClickWhatsApp } from '@/utils/googleAnalytics';

const PAGES: Record<string, { location: string; message?: string }> = {
  '/': { location: 'home_floating' },
  '/propiedades': { location: 'properties_floating', message: 'Hola, quiero información sobre las propiedades disponibles' },
  '/nosotros': { location: 'nosotros_floating' },
  '/contacto': { location: 'contact_floating' },
  '/nuestros-servicios': { location: 'servicios_floating' },
};

/** WhatsApp flotante y volver arriba. La ficha de propiedad tiene sus propios botones. */
const FloatingActions = () => {
  const { pathname } = useLocation();
  const { whatsapp } = useSiteContent('contacto');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname.startsWith('/propiedad/')) return null;
  const { location, message = WA_GENERAL } = PAGES[pathname] ?? { location: 'floating' };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
      {scrolled && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex h-touch w-touch items-center justify-center rounded-full bg-brand-navy text-white shadow-raised"
          aria-label="Volver arriba"
        >
          <ChevronUp className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      <a
        href={waHref(whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackClickWhatsApp({ location })}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-raised hover:bg-whatsapp-hover"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="h-7 w-7" aria-hidden="true" />
      </a>
    </div>
  );
};

export default FloatingActions;
