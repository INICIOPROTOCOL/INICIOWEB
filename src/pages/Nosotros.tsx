import { Calendar, Eye, Heart, Shield, Target, TrendingUp } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import Heading from '@/components/layout/Heading';
import PageHero from '@/components/layout/PageHero';
import Section from '@/components/layout/Section';
import { useScrollToTop } from '@/hooks/useScrollToTop';

const EMPRESA = {
  lema: "En INICIO NEGOCIOS INMOBILIARIOS, nos enorgullecemos de asesorar a nuestros clientes en sus objetivos, brindando facilidades para concretar sus operaciones",
  quienesSomos: "Un equipo de profesionales dedicados a los servicios inmobiliarios en Villa Allende, Mendiolaza, alrededores en Sierras Chicas y Córdoba.",
  mision: "Acompañarte en cada paso de tus operaciones inmobiliarias, brindándote un servicio integral y de confianza. Por eso hemos creado un equipo que va más allá de lo tradicional, con un departamento de asesoría legal y contable para resolver todas tus inquietudes.",
  vision: "Ser la inmobiliaria de referencia, reconocida por nuestra integridad, profesionalismo y por la excelencia en el servicio al cliente. Buscamos ser la guía de confianza para quienes nos eligen.",
  valores: [
    {
      titulo: "Transparencia",
      descripcion: "Comprometidos a una comunicación clara en todo el proceso, logrando la tranquilidad a la hora de confiar en nosotros.",
      icono: Shield
    },
    {
      titulo: "Compromiso",
      descripcion: "Asumimos cada operación con seriedad y dedicación que se merece, trabajando para alcanzar los objetivos de quienes confían en nosotros.",
      icono: Heart
    },
    {
      titulo: "Innovación",
      descripcion: "Estamos en constante aprendizaje sobre las nuevas tendencias del mercado para ofrecer las soluciones más efectivas.",
      icono: TrendingUp
    }
  ],
  fundacion: {
    año: "2021", 
    historia: "En INICIO, crecemos y nos adaptamos constantemente para ofrecerte la mejor experiencia. Tu tranquilidad y éxito son nuestro principal objetivo."
  },
};

const Nosotros = () => {
  useScrollToTop();

  return (
    <>
      <PageHero eyebrow="Conocé nuestra historia" title="Nosotros" subtitle={EMPRESA.quienesSomos} />

      <Section width="medium">
        <Heading title="Somos Inicio Negocios Inmobiliarios" subtitle={EMPRESA.lema} />
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { Icon: Target, title: 'Nuestra misión', text: EMPRESA.mision },
            { Icon: Eye, title: 'Nuestra visión', text: EMPRESA.vision },
          ].map(({ Icon, title, text }) => (
            <article key={title} className="rounded-card border border-slate-200 p-6 sm:p-8">
              <Icon className="h-8 w-8 text-brand-orange-600" aria-hidden="true" />
              <h3 className="mt-4 font-poppins text-h3 font-semibold text-brand-navy">{title}</h3>
              <p className="mt-2 text-ink-muted">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 flex gap-4 rounded-card bg-brand-navy-50 p-6">
          <Calendar className="h-6 w-6 shrink-0 text-brand-orange-600" aria-hidden="true" />
          <p>
            <strong className="block text-brand-navy">Fundada en {EMPRESA.fundacion.año}</strong>
            <span className="text-ink-muted">{EMPRESA.fundacion.historia}</span>
          </p>
        </div>
      </Section>

      <Section tone="tint">
        <Heading title="Nuestros valores" />
        <ul className="grid gap-4 md:grid-cols-3">
          {EMPRESA.valores.map(({ titulo, descripcion, icono: Icon }) => (
            <li key={titulo} className="rounded-card bg-white p-6 shadow-card">
              <Icon className="h-8 w-8 text-brand-orange-600" aria-hidden="true" />
              <h3 className="mt-4 font-poppins text-h3 font-semibold text-brand-navy">{titulo}</h3>
              <p className="mt-2 text-ink-muted">{descripcion}</p>
            </li>
          ))}
        </ul>
      </Section>

      <ContactForm />
    </>
  );
};

export default Nosotros;
