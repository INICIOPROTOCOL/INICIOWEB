import { useSearchParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import PageHero from '@/components/layout/PageHero';
import Section from '@/components/layout/Section';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { useScrollToHash } from '@/hooks/useScrollToHash';
import { useSiteContent } from '@/hooks/useSiteContent';
import { telHref } from '@/lib/contact';

const SERVICIOS: Record<string, string> = {
  tasacion: 'Tasación de propiedad',
  venta: 'Venta de propiedad',
  compra: 'Compra de propiedad',
  alquiler: 'Alquiler de propiedad',
  'busco-alquilar': 'Busco alquilar',
  legal: 'Asesoramiento legal',
  contable: 'Servicios contables',
  administracion: 'Administración de propiedad',
};

const Contact = () => {
  useScrollToHash();
  const [params] = useSearchParams();
  const contacto = useSiteContent('contacto');
  const query = contacto.lat !== null && contacto.lng !== null ? `${contacto.lat},${contacto.lng}` : contacto.address;

  const cards = [
    { Icon: Phone, title: 'Teléfono', value: contacto.phone, href: telHref(contacto.phone) },
    { Icon: Mail, title: 'Email', value: contacto.email, href: `mailto:${contacto.email}` },
    { Icon: MapPin, title: 'Oficina', value: contacto.address, note: 'Atención presencial con cita previa' },
    ...(contacto.hours ? [{ Icon: Clock, title: 'Horarios', value: contacto.hours }] : []),
  ];

  return (
    <>
      <PageHero title="Contacto" subtitle="Elegí la forma que prefieras: te respondemos en menos de 24 horas.">
        <WhatsAppButton location="contact_hero">WhatsApp directo</WhatsAppButton>
        <a href={telHref(contacto.phone)} className="inline-flex min-h-touch items-center justify-center gap-2 rounded-control border-2 border-white/60 px-6 font-semibold text-white hover:bg-white/10">
          <Phone className="h-5 w-5" aria-hidden="true" />
          Llamar ahora
        </a>
      </PageHero>

      <div id="formulario" className="scroll-mt-header">
        <ContactForm showHeader={false} showContactInfo={false} defaultTipoInmueble={SERVICIOS[params.get('servicio') ?? ''] ?? ''} />
      </div>

      <Section width="medium">
        <h2 className="sr-only">Datos de contacto y ubicación</h2>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <ul className="space-y-3">
            {cards.map(({ Icon, title, value, href, note }) => (
              <li key={title} className="flex gap-4 rounded-card border border-slate-200 p-4">
                <Icon className="mt-1 h-5 w-5 shrink-0 text-brand-orange-600" aria-hidden="true" />
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <p className="text-sm text-ink-muted">{title}</p>
                  {href ? <a href={href} className="font-semibold text-brand-navy underline">{value}</a> : <p className="font-semibold text-brand-navy">{value}</p>}
                  {note && <p className="text-sm text-ink-muted">{note}</p>}
                </div>
              </li>
            ))}
          </ul>
          <div>
            <div className="h-80 overflow-hidden rounded-card border border-slate-200 bg-brand-navy-50 lg:h-full lg:min-h-80">
              <iframe
                title={`Mapa: ${contacto.address}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
            <a
              href={`https://www.google.com/maps?q=${encodeURIComponent(query)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch items-center font-semibold text-brand-navy underline"
            >
              Ver en el mapa
            </a>
          </div>
        </div>
      </Section>
    </>
  );
};

export default Contact;
