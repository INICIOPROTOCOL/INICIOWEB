import { Link } from 'react-router-dom';
import Container from '@/components/layout/Container';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { useSiteContent } from '@/hooks/useSiteContent';

const FinalCta = () => {
  const cta = useSiteContent('home.cta');
  return (
    <section className="relative isolate overflow-hidden bg-brand-navy py-section text-center text-white">
      <img
        src={cta.image || '/img/familia-640.webp'}
        srcSet={cta.image ? undefined : '/img/familia-640.webp 640w, /img/familia-1280.webp 1280w'}
        sizes="100vw"
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-brand-navy-900/85" />
      <Container width="narrow">
        <h2 className="font-poppins text-h2 font-bold break-words">{cta.title}</h2>
        <p className="mt-3 text-lead text-white/90 break-words">{cta.text}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <WhatsAppButton location="home_contact_section" />
          <Link
            to="/contacto?servicio=tasacion#formulario"
            className="inline-flex min-h-touch items-center justify-center rounded-control bg-white px-6 py-3 font-semibold text-brand-navy hover:bg-brand-navy-100"
          >
            {cta.buttonText}
          </Link>
        </div>
      </Container>
    </section>
  );
};

export default FinalCta;
