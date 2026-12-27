// Respaldo incluido en el sitio: si la API falla se muestra esto. Tiene que
// coincidir con src/content/defaults.js del backend (seed).
// image / ogImage vacios = imagen incluida en el sitio.
import type { SiteContent } from './types';

export const DEFAULT_CONTENT: SiteContent = {
  'home.hero': {
    title: 'Encontra el',
    titleHighlight: 'lugar que buscas',
    subtitle: 'La inmobiliaria mas completa para la busqueda de tu propiedad',
    ctaText: '',
    ctaLink: '',
    image: '',
  },
  'home.destacados': {
    title: 'Las mejores oportunidades del mercado',
    subtitle:
      'Descubre una selección exclusiva de propiedades premium, cuidadosamente elegidas por nuestro equipo de expertos.',
  },
  'home.servicios': {
    items: [
      { icon: 'Key', title: 'Ventas', text: 'Asesoramiento completo para la venta de tu propiedad.' },
      { icon: 'Building', title: 'Alquileres', text: 'Gestión integral tanto para el Locador como Locatario.' },
      { icon: 'Calculator', title: 'Tasaciones', text: 'Valuaciones profesionales.' },
      { icon: 'Gavel', title: 'Legales', text: 'Asesoría jurídica especializada en derecho inmobiliario.' },
      { icon: 'FileText', title: 'Contabilidad', text: 'Servicios contables.' },
      { icon: 'Settings', title: 'Administraciones', text: 'Administración profesional de propiedades y consorcios.' },
    ],
  },
  'home.nosotros': {
    title: 'Estamos para acompañarte',
    text: 'Tu compañia en el proceso de tus objetivos inmobiliarios',
    image: '',
  },
  'home.testimonios': { items: [] },
  'home.faq': { items: [] },
  'home.titulos': {
    servicios: 'Soluciones inmobiliarias integrales',
    serviciosSubtitle: 'Todas tus necesidades inmobiliarias, legales y contables en un solo lugar.',
    testimonios: 'Lo que dicen nuestros clientes',
    faq: 'Preguntas frecuentes',
  },
  'home.porque': {
    items: [
      { title: 'Transparencia', text: 'Comunicación clara en todo el proceso, para que decidas con tranquilidad.' },
      { title: 'Compromiso', text: 'Cada operación con la seriedad y dedicación que se merece.' },
      { title: 'Respaldo profesional', text: 'Equipo legal y contable propio para resolver todas tus inquietudes.' },
    ],
  },
  'home.cta': {
    title: '¿Querés vender o alquilar tu propiedad?',
    text: 'Pedí una tasación profesional y te acompañamos en todo el proceso.',
    buttonText: 'Solicitar tasación',
    image: '',
  },
  contacto: {
    phone: '+54 351-5155669',
    whatsapp: '5493515155669',
    email: 'inicio.inmob@gmail.com',
    address: 'Mendiolaza, Córdoba',
    hours: '',
    lat: null,
    lng: null,
    instagram: 'https://www.instagram.com/inicio.inmobiliaria/',
    facebook: 'https://www.facebook.com/inicio.neg.inmob/',
  },
  seo: { title: 'Inicio Negocios Inmobiliarios', description: 'Protocolo Project', ogImage: '' },
  banner: { text: '', link: '', active: false, startsAt: '', endsAt: '' },
};
