import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import AboutIntro from '@/components/content/AboutIntro';
import Faq from '@/components/content/Faq';
import FinalCta from '@/components/content/FinalCta';
import WhyUs from '@/components/content/WhyUs';
import FeaturedHeading from '@/components/content/FeaturedHeading';
import HeroSection from '@/components/content/HeroSection';
import ServicesSection from '@/components/content/ServicesSection';
import SiteBanner from '@/components/content/SiteBanner';
import Testimonials from '@/components/content/Testimonials';
import { SiteContentOverride } from '@/hooks/useSiteContent';
import type { SectionKey, SiteContent } from '@/content/types';

const SeoPreview = ({ seo }: { seo: SiteContent['seo'] }) => (
  <div className="p-6 bg-white break-words [overflow-wrap:anywhere]">
    <p className="text-xl text-blue-800">{seo.title}</p>
    <p className="text-gray-600">{seo.description}</p>
    <img src={seo.ogImage || '/home_screen.png'} alt="Imagen para compartir" className="mt-4 max-h-64 rounded" />
  </div>
);

function renderSection(section: SectionKey, value: SiteContent[SectionKey]) {
  switch (section) {
    case 'home.hero':
      return <HeroSection />;
    case 'home.destacados':
      return <div className="p-4 bg-white"><FeaturedHeading /></div>;
    case 'home.servicios':
      return <ServicesSection />;
    case 'home.nosotros':
      return <div className="p-4 bg-[#FFF4E5]"><AboutIntro /></div>;
    case 'home.testimonios':
      return <Testimonials />;
    case 'home.faq':
      return <Faq />;
    case 'home.titulos':
      return (
        <>
          <ServicesSection />
          <Testimonials />
          <Faq />
        </>
      );
    case 'home.porque':
      return <WhyUs />;
    case 'home.cta':
      return <FinalCta />;
    case 'contacto':
      return (
        <>
          <ContactForm showHeader={false} className="py-4" />
          <Footer />
        </>
      );
    case 'seo':
      return <SeoPreview seo={value as SiteContent['seo']} />;
    case 'banner':
      return <SiteBanner preview />;
  }
}

// Los mismos componentes del sitio con el borrador, sin interaccion.
const ContentPreview = ({ section, value }: { section: SectionKey; value: SiteContent[SectionKey] }) => (
  <div className="rounded-xl border bg-white overflow-auto max-h-[70vh]">
    <div
      // `inert` evita foco y clics en la vista previa (React 18 no tipa el atributo).
      ref={(node) => node?.setAttribute('inert', '')}
      className="pointer-events-none select-none"
      style={{ zoom: 0.65 }}
    >
      <SiteContentOverride.Provider value={{ [section]: value }}>
        {renderSection(section, value)}
      </SiteContentOverride.Provider>
    </div>
  </div>
);

export default ContentPreview;
