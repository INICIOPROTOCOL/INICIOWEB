import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Upload } from 'lucide-react';
import { isAxiosError } from 'axios';
import Container from '@/components/layout/Container';
import { SERVICE_LINKS } from '@/content/navigation';
import { apiClient } from '@/lib/apiClient';
import { telHref } from '@/lib/contact';
import { useSiteContent } from '@/hooks/useSiteContent';

const MAX_CV = 10 * 1024 * 1024;

const readBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('No pudimos leer el archivo.'));
    reader.readAsDataURL(file);
  });

const CvUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);

  const select = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0];
    e.target.value = '';
    if (!next) return;
    if (!/\.(pdf|docx?)$/i.test(next.name)) return setStatus({ ok: false, message: 'Elegí un archivo PDF o Word.' });
    if (next.size > MAX_CV) return setStatus({ ok: false, message: 'El archivo supera los 10 MB.' });
    setStatus(null);
    setFile(next);
  };

  const send = async () => {
    if (!file) return;
    setSending(true);
    setStatus(null);
    try {
      await apiClient.post('/contactos/send-cv', {
        pdfBase64: await readBase64(file),
        nombreArchivo: file.name,
        tipoArchivo: file.type,
        tamañoArchivo: file.size,
      });
      setStatus({ ok: true, message: '¡CV enviado! Gracias por postularte.' });
      setFile(null);
    } catch (err) {
      const data = isAxiosError(err) ? (err.response?.data as { message?: string } | undefined) : undefined;
      setStatus({ ok: false, message: data?.message || 'No pudimos enviar el CV. Probá de nuevo más tarde.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="flex min-h-touch cursor-pointer items-center gap-2 rounded-control border border-white/30 px-3 text-sm focus-within:ring-2 focus-within:ring-brand-orange">
        <Upload className="h-4 w-4 shrink-0 text-brand-orange-300" aria-hidden="true" />
        <span className="truncate">{file ? file.name : 'Adjuntar CV (PDF o Word)'}</span>
        <input type="file" accept=".pdf,.doc,.docx" onChange={select} className="sr-only" />
      </label>
      {file && (
        <button
          type="button"
          onClick={send}
          disabled={sending}
          className="min-h-touch w-full rounded-control bg-brand-orange-600 font-semibold text-white hover:bg-brand-orange-700 disabled:opacity-60"
        >
          {sending ? 'Enviando…' : 'Enviar CV'}
        </button>
      )}
      <p role="status" className={status?.ok ? 'text-sm text-green-300' : 'text-sm text-brand-orange-300'}>
        {status?.message}
      </p>
    </div>
  );
};

const Title = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-4 text-eyebrow font-bold uppercase text-brand-orange-300">{children}</h2>
);

const Footer = () => {
  const contacto = useSiteContent('contacto');
  const social = [
    { href: contacto.facebook, Icon: Facebook, label: 'Facebook' },
    { href: contacto.instagram, Icon: Instagram, label: 'Instagram' },
  ].filter(({ href }) => href.startsWith('https://'));
  const linkClass = 'inline-flex min-h-touch items-center gap-3 text-sm text-white/85 hover:text-white hover:underline';

  return (
    <footer className="bg-brand-navy-900 text-white">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-3 font-poppins text-lg font-bold">
            <img src="/logo_grande_fondo_azul.svg" alt="" width={48} height={48} loading="lazy" className="h-12 w-12 object-contain" />
            Inicio Negocios Inmobiliarios
          </p>
          <p className="mt-4 text-sm text-white/85">Tu inmobiliaria de confianza.</p>
          <p className="mt-1 text-sm text-white/85">Conrado Cazzola · Matrícula CPI 6842</p>
          <div className="mt-4 flex gap-2">
            {social.map(({ href, Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Seguinos en ${label}`} className="flex h-touch w-touch items-center justify-center rounded-control bg-white/10 hover:bg-white/20">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Servicios">
          <Title>Servicios</Title>
          <ul>
            {SERVICE_LINKS.map((service) => (
              <li key={service.to}>
                <Link to={service.to} className={linkClass}>{service.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <Title>Contacto</Title>
          <ul className="[overflow-wrap:anywhere]">
            <li>
              <a href={telHref(contacto.phone)} className={linkClass}>
                <Phone className="h-4 w-4 shrink-0 text-brand-orange-300" aria-hidden="true" />{contacto.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${contacto.email}`} className={linkClass}>
                <Mail className="h-4 w-4 shrink-0 text-brand-orange-300" aria-hidden="true" />{contacto.email}
              </a>
            </li>
            <li className="flex min-h-touch items-center gap-3 text-sm text-white/85">
              <MapPin className="h-4 w-4 shrink-0 text-brand-orange-300" aria-hidden="true" />{contacto.address}
            </li>
            {contacto.hours && (
              <li className="flex min-h-touch items-center gap-3 text-sm text-white/85">
                <Clock className="h-4 w-4 shrink-0 text-brand-orange-300" aria-hidden="true" />{contacto.hours}
              </li>
            )}
          </ul>
        </div>

        <div>
          <Title>Trabajá con nosotros</Title>
          <p className="mb-3 text-sm text-white/85">¿Te apasiona el mercado inmobiliario? Sumate al equipo.</p>
          <CvUpload />
        </div>
      </Container>
      {/* pb extra: el boton flotante de WhatsApp no tapa el texto. */}
      <Container className="border-t border-white/15 pb-24 pt-6 text-sm text-white/75 sm:pb-6">
        © {new Date().getFullYear()} Inicio Negocios Inmobiliarios. Todos los derechos reservados.
      </Container>
    </footer>
  );
};

export default Footer;
