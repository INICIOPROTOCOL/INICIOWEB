// Contenido institucional editable. El backend (src/content/sections.js) es quien
// valida; estos tipos reflejan sus esquemas.
export type ServiceItem = { icon: string; title: string; text: string };
export type Testimonial = { name: string; text: string; rating: number };
export type FaqItem = { q: string; a: string };

export type SiteContent = {
  'home.hero': {
    title: string;
    titleHighlight: string;
    subtitle: string;
    ctaText: string;
    ctaLink: string;
    image: string;
  };
  'home.destacados': { title: string; subtitle: string };
  'home.servicios': { items: ServiceItem[] };
  'home.nosotros': { title: string; text: string; image: string };
  'home.testimonios': { items: Testimonial[] };
  'home.faq': { items: FaqItem[] };
  // Bloques del inicio que el backend todavia no publica: se usa el respaldo.
  'home.titulos': { servicios: string; serviciosSubtitle: string; testimonios: string; faq: string };
  'home.porque': { items: { title: string; text: string }[] };
  'home.cta': { title: string; text: string; buttonText: string; image: string };
  contacto: {
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    hours: string;
    lat: number | null;
    lng: number | null;
    instagram: string;
    facebook: string;
  };
  seo: { title: string; description: string; ogImage: string };
  banner: { text: string; link: string; active: boolean; startsAt: string; endsAt: string };
};

export type SectionKey = keyof SiteContent;
