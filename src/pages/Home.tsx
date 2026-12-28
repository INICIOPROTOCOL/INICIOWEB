import ContactForm from '@/components/ContactForm';
import HeroSection from '@/components/content/HeroSection';
import FeaturedProperties from '@/components/content/FeaturedProperties';
import ServicesSection from '@/components/content/ServicesSection';
import WhyUs from '@/components/content/WhyUs';
import Testimonials from '@/components/content/Testimonials';
import Faq from '@/components/content/Faq';
import FinalCta from '@/components/content/FinalCta';
import { useScrollToTop } from '@/hooks/useScrollToTop';

const Home = () => {
  useScrollToTop();
  return (
    <>
      <HeroSection />
      <FeaturedProperties />
      <ServicesSection />
      <WhyUs />
      <Testimonials />
      <Faq />
      <FinalCta />
      <ContactForm title="Contacto" subtitle="Dejanos tu consulta y te respondemos en menos de 24 horas." badge="Escribinos" />
    </>
  );
};

export default Home;
