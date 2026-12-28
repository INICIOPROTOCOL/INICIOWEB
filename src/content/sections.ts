// Descripcion de cada seccion para generar el formulario de /admin/contenido.
// Los limites son los mismos que valida el backend.
import type { SectionKey } from './types';

export const SERVICE_ICON_OPTIONS = [
  { value: 'Key', label: 'Llave' },
  { value: 'Building', label: 'Edificio' },
  { value: 'Calculator', label: 'Calculadora' },
  { value: 'Gavel', label: 'Martillo' },
  { value: 'FileText', label: 'Documento' },
  { value: 'Settings', label: 'Engranaje' },
  { value: 'Home', label: 'Casa' },
  { value: 'Scale', label: 'Balanza' },
  { value: 'Users', label: 'Personas' },
  { value: 'Search', label: 'Lupa' },
  { value: 'TrendingUp', label: 'Gráfico' },
  { value: 'Award', label: 'Premio' },
];

export type Field = {
  name: string;
  label: string;
  kind: 'text' | 'textarea' | 'image' | 'number' | 'boolean' | 'date' | 'select';
  max?: number;
  required?: boolean;
  help?: string;
  options?: { value: string; label: string }[];
};

export type ListSpec = { max: number; itemLabel: string; fields: Field[] };

export type SectionSpec = {
  key: SectionKey;
  label: string;
  description: string;
  fields?: Field[];
  list?: ListSpec;
};

const LINK_HELP = 'Una página del sitio (por ejemplo /contacto) o una dirección https://';

export const SECTIONS: SectionSpec[] = [
  {
    key: 'home.hero',
    label: 'Portada',
    description: 'Lo primero que se ve al entrar.',
    fields: [
      { name: 'title', label: 'Título', kind: 'text', max: 40, required: true },
      { name: 'titleHighlight', label: 'Final del título en naranja', kind: 'text', max: 40 },
      { name: 'subtitle', label: 'Subtítulo', kind: 'textarea', max: 140 },
      { name: 'ctaText', label: 'Texto del botón', kind: 'text', max: 30, help: 'Vacío = sin botón.' },
      { name: 'ctaLink', label: 'Destino del botón', kind: 'text', max: 300, help: LINK_HELP },
      { name: 'image', label: 'Foto de fondo', kind: 'image' },
    ],
  },
  {
    key: 'home.destacados',
    label: 'Propiedades destacadas',
    description: 'Encabezado de las destacadas del inicio.',
    fields: [
      { name: 'title', label: 'Título', kind: 'text', max: 60, required: true },
      { name: 'subtitle', label: 'Subtítulo', kind: 'textarea', max: 180 },
    ],
  },
  {
    key: 'home.servicios',
    label: 'Servicios',
    description: 'Los cuadros de servicios del inicio.',
    list: {
      max: 9,
      itemLabel: 'Servicio',
      fields: [
        { name: 'icon', label: 'Ícono', kind: 'select', options: SERVICE_ICON_OPTIONS, required: true },
        { name: 'title', label: 'Nombre', kind: 'text', max: 24, required: true },
        { name: 'text', label: 'Descripción', kind: 'textarea', max: 80, required: true },
      ],
    },
  },
  {
    key: 'home.nosotros',
    label: 'Presentación',
    description: 'El bloque de bienvenida debajo de la portada.',
    fields: [
      { name: 'title', label: 'Título', kind: 'text', max: 60, required: true },
      { name: 'text', label: 'Texto', kind: 'textarea', max: 200 },
      { name: 'image', label: 'Logo o imagen', kind: 'image' },
    ],
  },
  {
    key: 'home.testimonios',
    label: 'Testimonios',
    description: 'Opiniones de clientes. Sin testimonios, el bloque no se muestra.',
    list: {
      max: 9,
      itemLabel: 'Testimonio',
      fields: [
        { name: 'name', label: 'Nombre', kind: 'text', max: 50, required: true },
        { name: 'text', label: 'Opinión', kind: 'textarea', max: 300, required: true },
        {
          name: 'rating',
          label: 'Estrellas',
          kind: 'select',
          required: true,
          options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: String(n) })),
        },
      ],
    },
  },
  {
    key: 'home.faq',
    label: 'Preguntas frecuentes',
    description: 'Sin preguntas, el bloque no se muestra.',
    list: {
      max: 15,
      itemLabel: 'Pregunta',
      fields: [
        { name: 'q', label: 'Pregunta', kind: 'text', max: 140, required: true },
        { name: 'a', label: 'Respuesta', kind: 'textarea', max: 600, required: true },
      ],
    },
  },
  {
    key: 'home.titulos',
    label: 'Títulos del inicio',
    description: 'Encabezados de servicios, testimonios y preguntas.',
    fields: [
      { name: 'servicios', label: 'Título de servicios', kind: 'text', max: 60, required: true },
      { name: 'serviciosSubtitle', label: 'Subtítulo de servicios', kind: 'textarea', max: 180 },
      { name: 'testimonios', label: 'Título de testimonios', kind: 'text', max: 60, required: true },
      { name: 'faq', label: 'Título de preguntas frecuentes', kind: 'text', max: 60, required: true },
    ],
  },
  {
    key: 'home.porque',
    label: 'Por qué elegirnos',
    description: 'Los motivos numerados del inicio.',
    list: {
      max: 6,
      itemLabel: 'Motivo',
      fields: [
        { name: 'title', label: 'Título', kind: 'text', max: 30, required: true },
        { name: 'text', label: 'Texto', kind: 'textarea', max: 120, required: true },
      ],
    },
  },
  {
    key: 'home.cta',
    label: 'Llamado final',
    description: 'El último bloque del inicio, antes del formulario.',
    fields: [
      { name: 'title', label: 'Título', kind: 'text', max: 70, required: true },
      { name: 'text', label: 'Texto', kind: 'textarea', max: 180 },
      { name: 'buttonText', label: 'Texto del botón', kind: 'text', max: 30, required: true },
      { name: 'image', label: 'Foto de fondo', kind: 'image' },
    ],
  },
  {
    key: 'contacto',
    label: 'Datos de contacto',
    description: 'Teléfono, WhatsApp, email y redes de todo el sitio.',
    fields: [
      { name: 'phone', label: 'Teléfono', kind: 'text', max: 30, required: true },
      {
        name: 'whatsapp',
        label: 'WhatsApp',
        kind: 'text',
        max: 30,
        required: true,
        help: 'Con código de país, solo números. Ej: 5493515551234',
      },
      { name: 'email', label: 'Email', kind: 'text', max: 80, required: true },
      { name: 'address', label: 'Dirección', kind: 'text', max: 80, required: true },
      { name: 'hours', label: 'Horarios', kind: 'text', max: 120, help: 'Vacío = no se muestran.' },
      { name: 'lat', label: 'Latitud (opcional)', kind: 'number', help: 'Con latitud y longitud aparece "Ver en el mapa".' },
      { name: 'lng', label: 'Longitud (opcional)', kind: 'number' },
      { name: 'instagram', label: 'Instagram', kind: 'text', max: 200 },
      { name: 'facebook', label: 'Facebook', kind: 'text', max: 200 },
    ],
  },
  {
    key: 'seo',
    label: 'Google y redes',
    description: 'Título y descripción de la pestaña y de los buscadores.',
    fields: [
      { name: 'title', label: 'Título', kind: 'text', max: 70, required: true },
      { name: 'description', label: 'Descripción', kind: 'textarea', max: 160 },
      { name: 'ogImage', label: 'Imagen para compartir', kind: 'image' },
    ],
  },
  {
    key: 'banner',
    label: 'Aviso',
    description: 'Franja de aviso arriba de todo el sitio.',
    fields: [
      { name: 'active', label: 'Mostrar el aviso', kind: 'boolean' },
      { name: 'text', label: 'Texto', kind: 'text', max: 120 },
      { name: 'link', label: 'Enlace (opcional)', kind: 'text', max: 300, help: LINK_HELP },
      { name: 'startsAt', label: 'Desde (opcional)', kind: 'date' },
      { name: 'endsAt', label: 'Hasta (opcional)', kind: 'date' },
    ],
  },
];
