import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, Building, Calculator, CheckCircle, FileText, Gavel, Home, Key, Scale,
  Search, Settings, TrendingUp, Users, type LucideIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useSiteContent } from '@/hooks/useSiteContent';

const base = '/nuestros-servicios';
const FALLBACK = { Icon: Building, href: base };

// El icono elegido define tambien a que parte de "Nuestros Servicios" lleva.
const SERVICE_ICONS: Record<string, { Icon: LucideIcon; href: string }> = {
  Key: { Icon: Key, href: `${base}#ventas` },
  Building: { Icon: Building, href: `${base}#alquileres` },
  Calculator: { Icon: Calculator, href: `${base}#tasaciones` },
  Gavel: { Icon: Gavel, href: `${base}#legales` },
  FileText: { Icon: FileText, href: `${base}#contabilidad` },
  Settings: { Icon: Settings, href: `${base}#administraciones` },
  Home: { Icon: Home, href: base },
  Scale: { Icon: Scale, href: base },
  Users: { Icon: Users, href: base },
  Search: { Icon: Search, href: base },
  TrendingUp: { Icon: TrendingUp, href: base },
  Award: { Icon: Award, href: base },
};

const ServicesSection = () => {
  const { items } = useSiteContent('home.servicios');
  if (items.length === 0) return null;

  return (
    <>
       {/* Services Section */}
      <section className="py-8 sm:py-12 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-6 sm:mb-10">
            <Badge variant="outline" className="mb-2 text-[#ec520b] border-[#ec520b]/30 bg-[#ec520b]/5">
              Nuestros Servicios
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2 font-poppins">
              Soluciones inmobiliarias integrales
            </h2>
            <p className="text-gray-600 max-w-3xl mx-auto text-xs sm:text-base mb-4 font-montserrat">
              Ofrecemos un servicio completo que abarca todas tus necesidades inmobiliarias, legales y contables
            </p>
          </div>
          <div className="flex justify-center">
            <Card className="bg-white/95 backdrop-blur-md border border-white/20 shadow-2xl rounded-3xl p-2 sm:p-4 w-full max-w-5xl relative overflow-hidden">
              {/* Gradient overlay interno */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#ec520b]/5 via-transparent to-[#ec520b]/10 rounded-3xl"></div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4 relative">
                {items.map((service, index) => {
                  const { Icon: IconComponent, href } = SERVICE_ICONS[service.icon] ?? FALLBACK;
                  return (
                    <Link key={index} to={href} className="group">
                      <div className="flex flex-col items-center justify-center p-4 sm:p-6 rounded-2xl transition-all duration-300 hover:bg-[#ec520b] hover:text-white hover:shadow-xl hover:scale-105 h-full min-h-[140px] sm:min-h-[160px] break-words [overflow-wrap:anywhere] border border-transparent hover:border-white/20">
                        {/* Icono: Naranja normal, Azul corporativo en hover para contraste */}
                        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#ec520b] group-hover:bg-[#022550] rounded-full flex items-center justify-center mb-4 transition-all duration-300 shadow-lg group-hover:shadow-xl">
                          <IconComponent className="h-6 w-6 sm:h-7 sm:w-7 text-white transition-colors duration-300" />
                        </div>
                        <span className="text-sm sm:text-base font-semibold text-gray-800 group-hover:text-white transition-colors text-center mb-2">
                          {service.title}
                        </span>
                        <span className="text-xs text-gray-500 group-hover:text-white/80 text-center px-2 leading-tight font-montserrat">
                          {service.text}
                        </span>
                        <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <ArrowRight className="h-4 w-4 text-white/80" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="text-center mt-6 pt-4 border-t border-gray-200/50">
                <p className="text-xs text-gray-500 font-montserrat">
                  <CheckCircle className="inline h-3 w-3 mr-1 text-green-500" />
                  Todos nuestros servicios incluyen asesoramiento personalizado.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
};

export default ServicesSection;
