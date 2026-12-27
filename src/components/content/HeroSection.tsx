import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SearchForm from '@/components/SearchForm';
import Container from '@/components/layout/Container';
import { useSiteContent } from '@/hooks/useSiteContent';
import { isSafeLink } from '@/lib/contact';

const DEFAULT_SRCSET = '/img/hero-640.webp 640w, /img/hero-1024.webp 1024w, /img/hero-1600.webp 1600w';

const HeroSection = () => {
  const hero = useSiteContent('home.hero');
  const showCta = hero.ctaText && hero.ctaLink && isSafeLink(hero.ctaLink);
  const ctaClass = 'mt-5 inline-flex min-h-touch items-center gap-2 font-semibold text-white underline underline-offset-4';
  const cta = (
    <>
      {hero.ctaText}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </>
  );

  return (
    <section className="relative isolate overflow-hidden bg-brand-navy-900 py-12 text-center text-white sm:py-20 lg:py-28">
      <img
        src={hero.image || '/img/hero-1024.webp'}
        srcSet={hero.image ? undefined : DEFAULT_SRCSET}
        sizes="(max-width: 640px) 320px, 100vw"
        alt=""
        width={1600}
        height={900}
        {...{ fetchpriority: 'high' }}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-navy-900/85 via-brand-navy/70 to-brand-navy-900/90" />
      <Container width="medium">
        <h1 className="font-poppins text-display font-bold break-words">
          {hero.title}
          {hero.titleHighlight && <span className="text-brand-orange-300"> {hero.titleHighlight}</span>}
        </h1>
        {hero.subtitle && <p className="mx-auto mt-4 max-w-2xl text-lead text-white/90 break-words">{hero.subtitle}</p>}
        <div className="mt-8">
          <SearchForm />
        </div>
        {showCta &&
          (hero.ctaLink.startsWith('/') ? (
            <Link to={hero.ctaLink} className={ctaClass}>{cta}</Link>
          ) : (
            <a href={hero.ctaLink} target="_blank" rel="noopener noreferrer" className={ctaClass}>{cta}</a>
          ))}
      </Container>
    </section>
  );
};

export default HeroSection;
