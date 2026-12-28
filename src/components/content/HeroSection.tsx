import { Link } from 'react-router-dom';
import SearchForm from '@/components/SearchForm';
import { Button } from '@/components/ui/button';
import { useSiteContent } from '@/hooks/useSiteContent';
import { isSafeLink } from '@/lib/contact';
import heroImage from '@/assets/hero-bg.jpg';

const HeroSection = () => {
  const hero = useSiteContent('home.hero');
  const showCta = hero.ctaText && hero.ctaLink && isSafeLink(hero.ctaLink);

  return (
    <section
      className="relative min-h-[60vh] sm:min-h-[55vh] flex items-center justify-center bg-cover bg-center bg-no-repeat pb-20"
      style={{ backgroundImage: `url("${hero.image || heroImage}")` }}
    >
      <div className="absolute inset-0 bg-gradient-hero opacity-80"></div>
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="animate-fade-in pt-8 sm:pt-0">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 font-poppins break-words">
            {hero.title}
            {hero.titleHighlight && (
              <span className="bg-gradient-to-r from-[#ff7b25] to-[#ff5e00] bg-clip-text text-transparent">
                {' '}
                {hero.titleHighlight}
              </span>
            )}
          </h1>
          {hero.subtitle && (
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto font-montserrat break-words">{hero.subtitle}</p>
          )}
          {showCta && (
            <Button asChild size="lg" className="mb-8 bg-[#ec520b] hover:bg-[#d64807] text-white font-semibold">
              {hero.ctaLink.startsWith('/') ? (
                <Link to={hero.ctaLink}>{hero.ctaText}</Link>
              ) : (
                <a href={hero.ctaLink} target="_blank" rel="noopener noreferrer">
                  {hero.ctaText}
                </a>
              )}
            </Button>
          )}
        </div>

        <div className="animate-slide-up">
          <SearchForm />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
