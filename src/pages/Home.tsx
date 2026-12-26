import PropertyCard from '@/components/PropertyCard';
import ContactForm from '@/components/ContactForm';
import { Button } from '@/components/ui/button';
import { Calculator, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useApiRequest } from '@/hooks/useApiRequest';
import { apiClient } from '@/lib/apiClient';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import HeroSection from '@/components/content/HeroSection';
import AboutIntro from '@/components/content/AboutIntro';
import FeaturedHeading from '@/components/content/FeaturedHeading';
import ServicesSection from '@/components/content/ServicesSection';
import Testimonials from '@/components/content/Testimonials';
import Faq from '@/components/content/Faq';
import { useSiteContent } from '@/hooks/useSiteContent';
import { waHref, WA_GENERAL } from '@/lib/contact';
import { trackClickWhatsApp } from '@/utils/googleAnalytics';

type FeaturedProperty = React.ComponentProps<typeof PropertyCard>['property'];

const Home = () => {
  useScrollToTop();
  const { whatsapp } = useSiteContent('contacto');
  const { data: featuredProperties, loading, error, request } = useApiRequest<FeaturedProperty[]>({ retries: 2, retryDelay: 1500 });

  useEffect(() => {
    const fetchFeatured = async () => {
      await request(async () => {
        // ✅ Endpoint 1: Listar propiedades destacadas
        const response = await apiClient.get('/propiedades?destacada=true&limit=3');
        return response.data || [];
      });
    };
    fetchFeatured();
  }, []);

  return (
  <div className="min-h-screen flex flex-col">
      <HeroSection />

      {/* Sección de Invitación actualizada */}
      <section 
        className="py-8 sm:py-12 relative bg-[#FFF4E5]"
      >
        <div className="max-w-7xl mx-auto px-2 sm:px-8 lg:px-16 relative z-10">
          <div className="bg-white backdrop-blur-sm border border-white/30 rounded-3xl p-4 sm:p-10 shadow-xl relative overflow-hidden">
            {/* Overlay sutil interno */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-white/10 rounded-3xl"></div>
            
            <AboutIntro />

            {/* Card Solicitar Tasación */}
            <div className="w-full relative z-10">
              <div className="bg-[#ec520b] rounded-xl p-6 text-white relative overflow-hidden group transform hover:scale-105 transition-all duration-300 w-full shadow-xl">
                <div className="absolute top-0 right-0 w-20 h-20 bg-white/20 rounded-full -translate-y-6 translate-x-6"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/10 group-hover:to-black/20 transition-colors duration-300"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <Calculator className="h-8 w-8 mb-4 text-white/90" />
                    <h4 className="text-lg font-semibold mb-2">¿Estás buscando vender tu propiedad?</h4>
                    <p className="text-white/80 text-sm mb-4 md:mb-0 font-montserrat">
                      Solicita una tasación profesional
                    </p>
                  </div>
                  <Button 
                    asChild
                    className="w-full md:w-auto bg-white text-[#ec520b] hover:bg-[#022550] hover:text-white font-semibold shadow-lg transition-all duration-300"
                  >
                    <Link to="/contacto?servicio=tasacion#formulario">
                      Solicitar Tasación
                      <Calculator className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Featured Properties */}
      <section 
        className="py-8 sm:py-12 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(/family-inicio.png)` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/60 to-white/70"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FeaturedHeading />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
            {error ? (
              <div className="col-span-full text-center py-12 text-gray-500">
                No pudimos cargar las propiedades destacadas.
              </div>
            ) : loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="h-56 sm:h-64 bg-gray-100 rounded-xl animate-pulse" />
              ))
            ) : (
              Array.isArray(featuredProperties) && featuredProperties.length > 0 ? (
                featuredProperties
                  .filter((property) => property.destacada === true)
                  .map((property, index) => (
                    <div 
                      key={property.id}
                      className="group animate-fade-in-up transition-all duration-500 hover:scale-105 hover:shadow-xl"
                      style={{ animationDelay: `${index * 0.15}s` }}
                    >
                      <PropertyCard property={property} />
                    </div>
                  ))
              ) : (
                <div className="col-span-full text-center py-12 text-gray-400">
                  No hay propiedades destacadas actualmente.
                </div>
              )
            )}
          </div>
        </div>
      </section>


      <ServicesSection />

      <Testimonials />
      <Faq />

      {/* ContactForm con fondo de imagen y overlay como Contact.tsx */}
      {/* Contact Section - Estilo clásico, fondo blanco, card con overlay, logo, header, CTA WhatsApp, ContactForm sin header ni info lateral */}
      <section className="py-12 bg-white border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-3xl p-4 sm:p-10 shadow-xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#ec520b]/5 via-transparent to-[#022550]/5 rounded-3xl"></div>
            <div className="text-center mb-8 relative">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-[#ec520b] to-[#ec520b] rounded-full mb-4">
              <img
                  src="/logo_grande_fondo_azul.svg"
                  alt="Logo"
                  className="w-16 h-16 object-contain"
                />
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-poppins">
                Contacto
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-[#022550] text-lg sm:text-xl font-montserrat">
                <span>Podes comunicarte por</span>
                <a 
	                  href={waHref(whatsapp, WA_GENERAL)} 
	                  target="_blank" 
	                  rel="noopener noreferrer"
	                  onClick={() => trackClickWhatsApp({ location: 'home_contact_section' })}
	                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-500 hover:bg-green-600 rounded-full transition-colors duration-300 font-semibold text-sm sm:text-base font-montserrat"
	                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <span>o completar el siguiente formulario</span>
              </div>
            </div>
            <div className="max-w-3xl mx-auto">
              <ContactForm 
                showContactInfo={false}
                showHeader={false}
                className="!py-0"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Botón Flotante de WhatsApp */}
      <div className="fixed bottom-6 right-6 z-50">
        <a
	          href={waHref(whatsapp, WA_GENERAL)}
	          target="_blank"
	          rel="noopener noreferrer"
	          onClick={() => trackClickWhatsApp({ location: 'home_floating' })}
	          className="group flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300"
	          aria-label="Contactar por WhatsApp"
	        >
          <MessageCircle className="h-7 w-7 sm:h-8 sm:w-8" />
          <span className="absolute right-full mr-4 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
            ¡Contáctanos por WhatsApp!
            <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-gray-900"></span>
          </span>
        </a>
      </div>
    </div>
  );
};

export default Home;
