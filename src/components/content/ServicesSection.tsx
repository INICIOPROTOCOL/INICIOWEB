import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, Building, Calculator, FileText, Gavel, Home, Key, Scale,
  Search, Settings, TrendingUp, Users, type LucideIcon,
} from 'lucide-react';
import Section from '@/components/layout/Section';
import Heading from '@/components/layout/Heading';
import { useSiteContent } from '@/hooks/useSiteContent';

const base = '/nuestros-servicios';
const FALLBACK = { Icon: Building, href: base };

// El icono elegido define tambien a que parte de "Nuestros Servicios" lleva.
const SERVICE_ICONS: Record<string, { Icon: LucideIcon; href: string }> = {
  Key: { Icon: Key, href: `${base}#ventas` },
  Building: { Icon: Building, href: `${base}#alquileres` },
  Calculator: { Icon: Calculator, href: `${base}#tasaciones` },
  Gavel: { Icon: Gavel, href: `${base}#legales` },
  FileText: { Icon: FileText, href: `${base}#contabilidad` },
  Settings: { Icon: Settings, href: `${base}#administraciones` },
  Home: { Icon: Home, href: base },
  Scale: { Icon: Scale, href: base },
  Users: { Icon: Users, href: base },
  Search: { Icon: Search, href: base },
  TrendingUp: { Icon: TrendingUp, href: base },
  Award: { Icon: Award, href: base },
};

const ServicesSection = () => {
  const { items } = useSiteContent('home.servicios');
  const titles = useSiteContent('home.titulos');
  if (items.length === 0) return null;

  return (
    <Section>
      <Heading eyebrow="Nuestros servicios" title={titles.servicios} subtitle={titles.serviciosSubtitle} />
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {items.map((service, index) => {
          const { Icon, href } = SERVICE_ICONS[service.icon] ?? FALLBACK;
          return (
            <li key={index} className="min-w-0">
              <Link
                to={href}
                className="group flex h-full items-start gap-4 rounded-card border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-orange hover:shadow-raised"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-brand-orange-50 text-brand-orange-600">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                  <span className="block font-poppins text-h3 font-semibold text-brand-navy">{service.title}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{service.text}</span>
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-brand-orange-600" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
};

export default ServicesSection;
