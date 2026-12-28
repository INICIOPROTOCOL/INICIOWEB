import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Mail, Phone } from 'lucide-react';
import Section from '@/components/layout/Section';
import Heading from '@/components/layout/Heading';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { CONTROL_CLASS } from '@/components/listing/SelectField';
import { apiClient } from '@/lib/apiClient';
import { contactRejectionMessage } from '@/lib/contactError';
import { telHref } from '@/lib/contact';
import { validateContact, type ContactValues } from '@/lib/contactForm';
import { useSiteContent } from '@/hooks/useSiteContent';
import { createEventId, getMetaCookies, trackEvent } from '@/utils/metaPixel';
import { trackGenerateLead } from '@/utils/googleAnalytics';
import { buildTrackingEnvelope } from '@/utils/trackingAttribution';
import { cn } from '@/lib/utils';

interface ContactFormProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  showContactInfo?: boolean;
  showHeader?: boolean;
  className?: string;
  defaultTipoInmueble?: string;
  propertyId?: string;
  propertyTitle?: string;
  leadType?: string;
}

const CONSULTAS = [
  'Venta de propiedad',
  'Compra de propiedad',
  'Alquiler de propiedad',
  'Busco alquilar',
  'Tasación de propiedad',
  'Asesoramiento legal',
  'Servicios contables',
  'Administración de propiedad',
  'Consulta general',
];

const FIELDS: { name: keyof ContactValues; label: string; type: string; autoComplete?: string; wide?: boolean }[] = [
  { name: 'nombre', label: 'Nombre', type: 'text', autoComplete: 'given-name' },
  { name: 'apellido', label: 'Apellido', type: 'text', autoComplete: 'family-name' },
  { name: 'celular', label: 'Celular', type: 'tel', autoComplete: 'tel' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'tipoInmueble', label: '¿En qué te podemos asesorar?', type: 'select', wide: true },
  { name: 'mensaje', label: 'Contanos más detalles', type: 'textarea', wide: true },
];

const ContactForm = ({
  title = '¡Hablemos!',
  subtitle = 'Estamos para ayudarte con todas tus necesidades inmobiliarias.',
  badge = 'Contactanos',
  showContactInfo = true,
  showHeader = true,
  className,
  defaultTipoInmueble = '',
  propertyId,
  propertyTitle,
  leadType = 'form',
}: ContactFormProps) => {
  const contacto = useSiteContent('contacto');
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const empty: ContactValues = { nombre: '', apellido: '', celular: '', email: '', tipoInmueble: defaultTipoInmueble, mensaje: '' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<ReturnType<typeof validateContact>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  // Mensaje de un 400 (p. ej. teléfono no válido): la persona puede corregirlo.
  const [rejection, setRejection] = useState<string | null>(null);

  useEffect(() => {
    if (defaultTipoInmueble) setValues((v) => ({ ...v, tipoInmueble: defaultTipoInmueble }));
  }, [defaultTipoInmueble]);

  const change = (name: keyof ContactValues, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    const found = validateContact(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setRejection(null);
    setStatus('sending');
    const eventId = createEventId();
    const { fbp, fbc } = getMetaCookies();
    const tracking = buildTrackingEnvelope({
      event_id: eventId,
      event_source_url: window.location.href,
      fbp,
      fbc,
      user_agent: navigator.userAgent,
      lead_type: leadType,
    });

    // Un solo intento: el backend limita a 5 envios por hora y un reintento puede duplicar el lead.
    try {
      await apiClient.post('/contactos', {
        nombre: values.nombre,
        apellido: values.apellido,
        telefono: values.celular,
        email: values.email,
        tipoInmueble: values.tipoInmueble,
        mensaje: values.mensaje,
        property_id: propertyId,
        property_title: propertyTitle,
        tracking,
      });
    } catch (err) {
      setRejection(contactRejectionMessage(err));
      setStatus('failed');
      return;
    }

    setStatus('sent');
    const leadParams: Record<string, unknown> = {
      content_name: values.tipoInmueble,
      content_category: 'Contacto',
      content_type: 'lead',
      lead_type: leadType,
    };
    if (propertyId) leadParams.content_ids = [propertyId];
    trackEvent('Lead', leadParams, { eventID: eventId });
    trackGenerateLead({ lead_type: leadType, property_id: propertyId, property_title: propertyTitle });
    setValues(empty);
  };

  const info = 'flex min-h-touch items-center gap-3 font-semibold [overflow-wrap:anywhere]';

  return (
    <Section tone="muted" width="medium" className={className}>
      {showHeader && <Heading eyebrow={badge} title={title} subtitle={subtitle} />}
      <div className={cn('grid gap-6', showContactInfo && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]')}>
        {showContactInfo && (
          <div className="order-2 rounded-card bg-brand-navy p-6 text-white lg:order-1">
            <h3 className="mb-3 font-poppins text-h3 font-semibold">Información de contacto</h3>
            <a href={telHref(contacto.phone)} className={info}>
              <Phone className="h-5 w-5 shrink-0 text-brand-orange-300" aria-hidden="true" />{contacto.phone}
            </a>
            <a href={`mailto:${contacto.email}`} className={cn(info, 'text-sm')}>
              <Mail className="h-5 w-5 shrink-0 text-brand-orange-300" aria-hidden="true" />{contacto.email}
            </a>
            <WhatsAppButton location="contact_form_info" className="mt-4 w-full">WhatsApp</WhatsAppButton>
          </div>
        )}

        <div className="order-1 rounded-card bg-white p-5 text-left text-ink shadow-card sm:p-8 lg:order-2">
          {status === 'sent' ? (
            <div role="status" className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 className="h-14 w-14 text-whatsapp" aria-hidden="true" />
              <p className="mt-4 font-poppins text-h3 font-semibold text-brand-navy">¡Gracias por tu consulta!</p>
              <p className="mt-2 text-ink-muted">Te respondemos en menos de 24 horas.</p>
              <button type="button" onClick={() => setStatus('idle')} className="mt-6 min-h-touch font-semibold text-brand-navy underline">
                Enviar otra consulta
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => {
                const fieldId = `${id}-${field.name}`;
                const error = errors[field.name];
                const props = {
                  id: fieldId,
                  name: field.name,
                  required: true,
                  value: values[field.name],
                  autoComplete: field.autoComplete,
                  'aria-invalid': Boolean(error),
                  'aria-describedby': error ? `${fieldId}-error` : undefined,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
                    change(field.name, e.target.value),
                  className: cn(CONTROL_CLASS, error && 'border-red-700', field.type === 'textarea' && 'h-auto py-3'),
                };
                return (
                  <div key={field.name} className={cn('min-w-0', field.wide && 'sm:col-span-2')}>
                    <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-brand-navy">{field.label}</label>
                    {field.type === 'select' ? (
                      <select {...props}>
                        <option value="">Elegí el tipo de consulta</option>
                        {CONSULTAS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea {...props} rows={4} />
                    ) : (
                      <input {...props} type={field.type} />
                    )}
                    {error && <p id={`${fieldId}-error`} className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
                  </div>
                );
              })}
              <div className="sm:col-span-2">
                {status === 'failed' && (
                  <div role="alert" className="mb-4 rounded-control border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    {rejection ?? 'No pudimos enviar tu consulta. Probá de nuevo en unos minutos o escribinos por WhatsApp.'}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="h-12 w-full rounded-control bg-brand-orange-600 font-semibold text-white transition-colors hover:bg-brand-orange-700 disabled:opacity-60"
                >
                  {status === 'sending' ? 'Enviando…' : 'Enviar consulta'}
                </button>
                <p className="mt-3 text-center text-sm text-ink-muted">Te respondemos en menos de 24 horas.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
};

export default ContactForm;
