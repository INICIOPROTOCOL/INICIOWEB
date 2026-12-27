import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Bed, Bath, Square, Car, MessageCircle, Eye, Layers, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { capitalizeAndFixAccent } from '@/utils/capitalize';
import { trackClickWhatsApp } from '@/utils/googleAnalytics';
import ResponsiveImage from '@/components/ResponsiveImage';
import { getPublicLocation } from '@/lib/location';

interface PropertyCardProps {
  property: {
    id: number;
    tokko_id?: number | null;
    slug: string;
    origen?: string;
    destacada?: boolean;
    titulo: string;
    descripcion?: string;
    area_construida?: string | number;
    area_total?: string | number;
    superficie_lote?: string | number;
    frente?: string | number;
    fondo?: string | number;
    habitaciones?: string | number;
    banos?: string | number;
    garages?: string | number;
    direccion: string;
    direccionAproximada?: boolean;
    ubicacion_id?: number;
    tipos_propiedad?: { nombre: string };
    ubicaciones?: { 
      id: number;
      pais: string;
      provincia: string;
      departamento?: string | null;
      ciudad: string;
      barrio?: string | null;
      codigo_postal?: string | null;
    };
    imagenes_propiedad?: Array<{ url_imagen: string; es_principal: boolean; orden: number }>;
    operaciones_propiedad?: Array<{
      precio: number;
      moneda: string;
      tipo_operacion?: { nombre: string };
      disponible?: boolean;
    }>;
    usuarios?: { nombre: string; apellido: string; telefono?: string; email?: string };
  };
  onContact?: () => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onContact }) => {
  const navigate = useNavigate();
  
  // Imagen principal
  const imagenPrincipal =
    property.imagenes_propiedad?.find((img) => img.es_principal) ||
    property.imagenes_propiedad?.[0];
  const imageSrc = imagenPrincipal?.url_imagen || '/logo_grande_fondo_azul.png';

  const operacion = property.operaciones_propiedad?.[0];
  const tipoOperacion =
    operacion?.tipo_operacion?.nombre
      ? capitalizeAndFixAccent(operacion.tipo_operacion.nombre)
      : '';

  const tipoProp = property.tipos_propiedad?.nombre
    ? capitalizeAndFixAccent(property.tipos_propiedad.nombre)
    : '';

  // Ubicación - mostrar ciudad y barrio (sin país/provincia)
  const ubicacion = (() => {
    if (property.ubicaciones?.ciudad) {
      const partes = [
        property.ubicaciones.ciudad,
        property.ubicaciones.barrio
      ].filter(Boolean);
      return partes.join(' - ');
    }
    
    // Fallback a dirección si no hay ubicaciones (nunca la calle si es aproximada)
    if (property.direccion && property.direccion !== 'No especificado') {
      return getPublicLocation(property);
    }
    
    return 'Consultar ubicación';
  })();

  // Título
  const titulo = property.titulo;
  const detailPath = `/propiedad/${property.slug || property.id}`;

  // Precio usando colores corporativos
  const formatPrice = (precio: number, moneda: string) =>
    new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: moneda === 'USD' ? 'USD' : 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(precio);
  const precio = operacion ? formatPrice(operacion.precio, operacion.moneda) : 'Consultar';

  // WhatsApp link siguiendo las instrucciones del proyecto - USAR SLUG
  const propertyUrl = `${window.location.origin}/propiedad/${property.slug || property.id}`;
  const whatsappMessage = `Hola! Me interesa obtener más información sobre la propiedad: ${titulo}. Puedes ver la propiedad aquí: ${propertyUrl}`;
  const whatsappLink = `https://wa.me/5493515155669?text=${encodeURIComponent(whatsappMessage)}`;

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackClickWhatsApp({
      location: 'property_card',
      property_id: property.id,
      property_title: titulo,
    });
    window.open(whatsappLink, '_blank', 'noopener,noreferrer');
    if (onContact) {
      onContact();
    }
  };

  const handleVerMasClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(`/propiedad/${property.slug || property.id}`, '_blank');
  };

  // Función helper para validar números (maneja tanto string como number y Decimal de Prisma)
  const isValidNumber = (value: string | number | null | undefined): boolean => {
    if (value === null || value === undefined || value === '') return false;
    const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
    return !isNaN(numValue) && numValue > 0;
  };

  const formatNumber = (value: string | number | null | undefined): string => {
    if (!isValidNumber(value)) return '';
    return typeof value === 'string' ? value : String(value);
  };

  // Lista de stats disponibles, en el orden que se muestran en la barra compacta
  const stats: { icon: React.ReactNode; label: string }[] = [];
  if (isValidNumber(property.habitaciones)) {
    stats.push({ icon: <Bed className="h-3.5 w-3.5" />, label: `${formatNumber(property.habitaciones)} hab` });
  }
  if (isValidNumber(property.banos)) {
    stats.push({ icon: <Bath className="h-3.5 w-3.5" />, label: `${formatNumber(property.banos)} baños` });
  }
  if (isValidNumber(property.garages)) {
    stats.push({ icon: <Car className="h-3.5 w-3.5" />, label: `${formatNumber(property.garages)} coch.` });
  }
  if (isValidNumber(property.area_construida)) {
    stats.push({ icon: <Layers className="h-3.5 w-3.5" />, label: `${formatNumber(property.area_construida)} m² cub.` });
  }
  if (isValidNumber(property.superficie_lote)) {
    stats.push({ icon: <Square className="h-3.5 w-3.5" />, label: `${formatNumber(property.superficie_lote)} m² lote` });
  } else if (isValidNumber(property.area_total)) {
    stats.push({ icon: <Square className="h-3.5 w-3.5" />, label: `${formatNumber(property.area_total)} m²` });
  }
  if (isValidNumber(property.frente) && isValidNumber(property.fondo)) {
    stats.push({ icon: <Ruler className="h-3.5 w-3.5" />, label: `${formatNumber(property.frente)}x${formatNumber(property.fondo)}m` });
  }
  // Mostramos como máximo 3 stats para que la barra no se sature; el resto se ve en el detalle.
  const visibleStats = stats.slice(0, 3);

  return (
    <Card className="group bg-white rounded-xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden border border-gray-200 h-full flex flex-col">
      {/* Imagen principal */}
      {/* Enlace duplicado del título: fuera del orden de tabulación */}
      <a href={detailPath} target="_blank" rel="noopener noreferrer" tabIndex={-1} className="relative block">
        <ResponsiveImage
          src={imageSrc}
          alt={titulo}
          width={400}
          height={192}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Badge tipo de propiedad, esquina superior izquierda */}
        {tipoProp && (
          <span className="absolute top-3 left-3 bg-white/95 text-[#022550] text-xs font-medium px-3 py-1 rounded-full shadow-sm">
            {tipoProp}
          </span>
        )}

        {/* Etiqueta tipo de operación, esquina superior derecha */}
        {tipoOperacion && (
          <span className="absolute top-3 right-3 bg-[#ec520b] text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm">
            {tipoOperacion}
          </span>
        )}

        {/* Badge de Destacada, debajo del tipo de operación */}
        {property.destacada && (
          <span className="absolute top-11 right-3 bg-[#022550] text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
            ⭐ Destacada
          </span>
        )}
      </a>

      <CardContent className="p-4 flex flex-col flex-1">
        {/* Precio, protagonista */}
        <a href={detailPath} target="_blank" rel="noopener noreferrer" tabIndex={-1} className="text-xl font-bold text-[#022550]">
          {precio}
        </a>

        {/* Título */}
        <h3 className="font-medium text-base text-gray-800 mt-0.5">
          <a href={detailPath} target="_blank" rel="noopener noreferrer" className="block truncate hover:text-[#ec520b] transition-colors">
            {titulo}
          </a>
        </h3>

        {/* Ubicación */}
        <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
          <MapPin className="h-3.5 w-3.5 text-[#ec520b] shrink-0" />
          <span className="line-clamp-1">{ubicacion}</span>
        </div>

        {/* Barra compacta de características, con divisores en vez de píldoras sueltas */}
        {visibleStats.length > 0 && (
          <div className="flex mt-3 bg-gray-50 rounded-lg overflow-hidden text-xs text-gray-600 divide-x divide-gray-200">
            {visibleStats.map((stat, index) => (
              <div key={index} className="flex-1 flex items-center justify-center gap-1.5 py-2">
                <span className="text-[#ec520b]">{stat.icon}</span>
                <span className="whitespace-nowrap">{stat.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100" data-interactive="true">
          <Button
            onClick={handleVerMasClick}
            variant="outline"
            type="button"
            className="flex-1 border-[#022550] text-[#022550] hover:bg-[#022550] hover:text-white transition-all duration-300 font-medium"
          >
            <Eye className="h-4 w-4 mr-2" />
            Ver +
          </Button>

          <Button
            onClick={handleWhatsAppClick}
            className="flex-1 bg-[#ec520b] hover:bg-[#022550] text-white transition-all duration-300 font-medium"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            WhatsApp
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PropertyCard;
