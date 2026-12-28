import { useSiteContent } from '@/hooks/useSiteContent';

const AboutIntro = () => {
  const about = useSiteContent('home.nosotros');

  return (
    <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
      <img
        src={about.image || '/logo_grande_fondo_azul.svg'}
        alt=""
        width={64}
        height={64}
        loading="lazy"
        className="mx-auto mb-4 h-16 w-16 rounded-card object-contain"
      />
      <h2 className="font-poppins text-h2 font-bold text-brand-navy break-words">{about.title}</h2>
      <p className="mt-3 text-lead text-ink-muted break-words">{about.text}</p>
    </div>
  );
};

export default AboutIntro;
