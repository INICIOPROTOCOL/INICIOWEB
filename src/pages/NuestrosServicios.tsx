import { Building, Calculator, CheckCircle2, FileText, Gavel, Key, Settings } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import PageHero from '@/components/layout/PageHero';
import Section from '@/components/layout/Section';
import { useScrollToHash } from '@/hooks/useScrollToHash';

const SERVICIOS = [
  {
    id: 'ventas',
    titulo: 'Ventas',
    descripcionCorta: 'Asesoramiento completo para la venta de tu propiedad.',
    icono: Key,
    caracteristicas: [
      'Valuación profesional',
      'Marketing digital especializado',
      'Fotografía profesional',
      'Tours virtuales 360°',
      'Asesoramiento legal incluido',
      'Gestión completa de documentación'
    ],
  },
  {
    id: 'alquileres',
    titulo: 'Alquileres',
    descripcionCorta: 'Gestión integral de alquileres.',
    icono: Building,
    caracteristicas: [
      'Búsqueda personalizada de inquilinos',
      'Verificación de informes y garantías',
      'Gestión de contratos',
    ],
  },
  {
    id: 'tasaciones',
    titulo: 'Tasaciones',
    descripcionCorta: 'Valuaciones profesionales con certificación oficial',
    icono: Calculator,
    caracteristicas: [
      'Análisis comparativo de mercado',
      'Informe detallado',
      'Actualización de valores'
    ],
  },
  {
    id: 'legales',
    titulo: 'Servicios Legales',
    descripcionCorta: 'Asesoría jurídica especializada en derecho inmobiliario',
    icono: Gavel,
    caracteristicas: [
      'Abogados especializados',
      'Revisión de documentación',
      'Gestión de escrituras',
      'Resolución de conflictos',
      'Asesoramiento preventivo',
      'Representación legal'
    ],
  },
  {
    id: 'contabilidad',
    titulo: 'Servicios Contables',
    descripcionCorta: 'Gestión contable especializada para el sector inmobiliario',
    icono: FileText,
    caracteristicas: [
      'Liquidación de impuestos',
      'Asesoramiento fiscal',
      'Optimización tributaria',
      'Gestión de AFIP',
      'Informes financieros'
    ],
  },
  {
    id: 'administraciones',
    titulo: 'Administraciones',
    descripcionCorta: 'Administración profesional de propiedades y consorcios',
    icono: Settings,
    caracteristicas: [
      'Gestión de locación e impuestos',
      'Gestión de expensas',
      'Mantenimiento preventivo',
      'Asambleas y reuniones',
    ],
  }
];

const NuestrosServicios = () => {
  useScrollToHash();

  return (
    <>
      <PageHero title="Nuestros servicios" subtitle="Soluciones integrales para tus necesidades inmobiliarias, legales y contables." />

      <Section tone="white">
        <h2 className="sr-only">Detalle de los servicios</h2>
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {SERVICIOS.map(({ id, titulo, descripcionCorta, icono: Icon, caracteristicas }) => (
            <article key={id} id={id} className="scroll-mt-20 rounded-card border border-slate-200 p-6 shadow-card">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-brand-orange-50 text-brand-orange-600">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-poppins text-h3 font-semibold text-brand-navy">{titulo}</h3>
                  <p className="text-ink-muted">{descripcionCorta}</p>
                </div>
              </div>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {caracteristicas.map((item) => (
                  <li key={item} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-whatsapp" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <ContactForm
        title="¿Necesitás alguno de nuestros servicios?"
        subtitle="Contactanos y te damos toda la información."
        badge="Consultanos"
      />
    </>
  );
};

export default NuestrosServicios;
