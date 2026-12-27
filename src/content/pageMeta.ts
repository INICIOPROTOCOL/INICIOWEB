import type { SiteContent } from './types';

const DESCRIPTION = 'Venta, alquiler y tasación de propiedades en Mendiolaza, Villa Allende y Sierras Chicas, Córdoba.';

const PAGES: Record<string, { title: string; description: string }> = {
  '/propiedades': { title: 'Propiedades en venta y alquiler', description: 'Casas, lotes y locales en venta y alquiler en Sierras Chicas y Córdoba. Filtrá por zona, tipo y precio.' },
  '/nuestros-servicios': { title: 'Nuestros servicios', description: 'Ventas, alquileres, tasaciones, administraciones y asesoría legal y contable para tus propiedades.' },
  '/nosotros': { title: 'Nosotros', description: 'Conocé al equipo de Inicio Negocios Inmobiliarios, en Mendiolaza y Sierras Chicas desde 2021.' },
  '/contacto': { title: 'Contacto', description: 'Escribinos por WhatsApp, llamanos o dejanos tu consulta. Te respondemos en menos de 24 horas.' },
};

export function pageMeta(pathname: string, seo: SiteContent['seo']) {
  const page = PAGES[pathname];
  if (page) return { title: `${page.title} | ${seo.title}`, description: page.description, indexable: true };
  if (pathname !== '/') return { title: `Página no encontrada | ${seo.title}`, description: DESCRIPTION, indexable: false };
  // "Protocolo Project" es el texto provisorio con el que se cargo el contenido.
  const description = seo.description && seo.description !== 'Protocolo Project' ? seo.description : DESCRIPTION;
  return { title: seo.title, description, indexable: true };
}
