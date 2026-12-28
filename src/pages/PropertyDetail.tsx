import { useEffect, useState, useCallback } from 'react';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useParams } from 'react-router-dom';
import { MapPin, Home, Bed, Bath, Car, Square, Eye, ArrowLeft, ArrowRight, X, MessageCircle, Calendar, Check, CheckCircle, Ruler, Layers, Heart, Share2 } from 'lucide-react';
import { Tag } from 'lucide-react';
import logoInicioBlanco from '@/assets/inicio_icono_blanco.svg';
import propertyPlaceholder from '@/assets/property-placeholder.svg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import PropertyMap from '@/components/PropertyMap';
import ResponsiveImage from '@/components/ResponsiveImage';
import * as Dialog from '@radix-ui/react-dialog';
import { getPublicLocation } from '@/lib/location';
import { apiClient } from '@/lib/apiClient';
import { contactRejectionMessage } from '@/lib/contactError';
import { createEventId, getMetaCookies, trackEvent } from '@/utils/metaPixel';
import { trackClickWhatsApp, trackGenerateLead, trackViewProperty } from '@/utils/googleAnalytics';
import { buildTrackingEnvelope } from '@/utils/trackingAttribution';
// import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';
import { capitalizeAndFixAccent, capitalizeTitle } from '@/utils/capitalize';
import { sanitizeHtml } from '@/utils/sanitizeHtml';

interface PropiedadDetalle {
  id: number;
  tokko_id?: number | null;
  slug: string;
  origen: string;
  destacada: boolean;
  titulo: string;
  descripcion?: string;
  area_construida?: number;
  area_total?: number;
  superficie_lote?: number;
  frente?: number;
  fondo?: number;
  habitaciones?: number;
  banos?: number;
  garages?: number;
  direccion: string;
  direccionAproximada?: boolean;
  latitud?: number;
  longitud?: number;
  estado_propiedad?: string;
  fecha_publicacion?: string;
  fecha_actualizacion?: string;
  tipos_propiedad?: { nombre: string };
  ubicaciones?: { 
    id: number;
    pais: string;
    provincia: string;
    departamento: string | null;
    ciudad: string;
    barrio: string | null;
    codigo_postal: string | null;
  };
  usuarios?: {
    nombre: string;
    apellido: string;
    telefono?: string;
    email: string;
  };
  imagenes_propiedad?: Array<{ url_imagen: string; es_principal: boolean; orden: number }>;
  propiedades_caracteristicas?: Array<{
    caracteristicas: {
      id: number;
      nombre: string;
      tipo_caracteristica: { id: number; nombre: string };
    };
  }>;
  operaciones_propiedad?: Array<{
    precio: number;
    moneda: string;
    disponible: boolean;
    tipos_operacion: { nombre: string };
  }>;
}


const PropertyDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: propiedad, loading, error, request } = useApiRequest<PropiedadDetalle>({ retries: 2, retryDelay: 1500 });
  const { loading: visitFormLoading, error: visitFormError, request: visitFormRequest } = useApiRequest({ retries: 2, retryDelay: 1500 });
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; type: 'success' | 'error'; message: string }>({ show: false, type: 'success', message: '' });
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});
  const [isFavorite, setIsFavorite] = useState(false);
  const [similarProperties, setSimilarProperties] = useState<PropiedadDetalle[]>([]);
  
  // Estados del formulario de visita (siempre abierto)
  const [visitForm, setVisitForm] = useState({
    nombre: '',
    celular: '', // Cambiar a celular para coincidir con ContactForm
    email: '',
    fecha_preferida: '',
    mensaje: ''
  });

  const [tiposCaracteristica, setTiposCaracteristica] = useState<{ id: number; nombre: string }[]>([]);
  const [tiposOperacion, setTiposOperacion] = useState<{ id: number; nombre: string }[]>([]);

  // Función para mostrar toast
  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast({ show: false, type: 'success', message: '' });
    }, 4000);
  };

  // Handler para errores de carga de imagen (Safari iOS fix)
  const handleImageError = (index: number) => {
    console.warn(`Error loading image at index ${index}, using fallback`);
    setImageErrors(prev => ({ ...prev, [index]: true }));
  };

  // Función para obtener URL de imagen con fallback a placeholder de casa
  const getImageUrl = (imagen: { url_imagen: string } | undefined, index: number) => {
    if (!imagen || imageErrors[index]) {
      return propertyPlaceholder; // Fallback al ícono de casa naranja
    }
    return imagen.url_imagen;
  };

  useEffect(() => {
    if (!slug) return;
    
    let mounted = true;
    
    const fetchData = async () => {
      try {
        // 🔍 Detectar si es ID numérico para decidir la estrategia
        const isNumericId = /^\d+$/.test(slug);
        
        // 🚀 DUAL PATH: Priorizar slug, fallback a ID
        await request(async () => {
          // Estrategia 1: Si parece ID numérico, intentar primero por ID (más rápido)
          if (isNumericId) {
            try {
              const response = await apiClient.get(`/propiedades/${slug}`);
              if (!mounted) return null;
              return response.data;
            } catch (idError) {
              console.warn('⚠️ No encontrada por ID, intentando por slug...');
            }
          }
          
          // Estrategia 2: Intentar por slug (siempre, incluso si es numérico)
          try {
            const response = await apiClient.get(`/propiedades/slug/${slug}`);
            if (!mounted) return null;
            return response.data;
          } catch (slugError) {
            // Si no es numérico y falló, no hay más opciones
            if (!isNumericId) {
              throw new Error(`Propiedad con slug "${slug}" no encontrada`);
            }
            throw slugError;
          }
        });
        
        if (!mounted) return;
        
        // Fetch datos auxiliares en paralelo
        const [tiposCaracRes, tiposOpRes] = await Promise.all([
          apiClient.get(`/tipos-caracteristica`),
          apiClient.get(`/tipos-operacion`)
        ]);
        
        if (!mounted) return;
        setTiposCaracteristica(tiposCaracRes.data || []);
        setTiposOperacion(tiposOpRes.data || []);
      } catch (error) {
        if (!mounted) return;
        console.error('❌ Error al cargar propiedad:', error);
        setTiposCaracteristica([]);
        setTiposOperacion([]);
      }
    };

    fetchData();
    
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]); // Solo dependemos de 'slug'

  useEffect(() => {
    if (!propiedad) return;
    const favoriteKey = `inicio:favoritos:${propiedad.id}`;
    setIsFavorite(localStorage.getItem(favoriteKey) === 'true');
    const previousTitle = document.title;
    document.title = `${propiedad.titulo} | Inicio Inmobiliaria`;
    const canonicalUrl = window.location.href;
    const imageUrl = propiedad.imagenes_propiedad?.[0]?.url_imagen || `${window.location.origin}/logo_grande_fondo_azul.png`;
    const price = propiedad.operaciones_propiedad?.[0];
    const description = propiedad.descripcion?.replace(/<[^>]+>/g, '').slice(0, 155) || `Conocé ${propiedad.titulo} en Inicio Inmobiliaria.`;
    const setMeta = (property: string, content: string) => {
      let tag = document.head.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
      if (!tag) { tag = document.createElement('meta'); tag.setAttribute('property', property); document.head.appendChild(tag); }
      tag.content = content;
    };
    setMeta('og:title', propiedad.titulo);
    setMeta('og:description', `${price ? formatPriceStatic(price.precio, price.moneda) : 'Precio a consultar'} · ${description}`);
    setMeta('og:image', imageUrl);
    setMeta('og:url', canonicalUrl);
    setMeta('og:type', 'website');
    let jsonLd = document.getElementById('property-jsonld');
    if (!jsonLd) { jsonLd = document.createElement('script'); jsonLd.id = 'property-jsonld'; jsonLd.setAttribute('type', 'application/ld+json'); document.head.appendChild(jsonLd); }
    jsonLd.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'RealEstateListing', name: propiedad.titulo,
      description, url: canonicalUrl, image: imageUrl,
      datePosted: propiedad.fecha_publicacion, address: { '@type': 'PostalAddress', addressLocality: propiedad.ubicaciones?.ciudad, addressRegion: propiedad.ubicaciones?.provincia },
      offers: price ? { '@type': 'Offer', price: price.precio, priceCurrency: price.moneda } : undefined,
    });
    return () => { document.title = previousTitle; document.getElementById('property-jsonld')?.remove(); };
  }, [propiedad]);

  useEffect(() => {
    if (!propiedad) return;
    apiClient.get('/propiedades').then(({ data }) => {
      const list = Array.isArray(data) ? data : data?.properties || [];
      setSimilarProperties(list.filter((item: PropiedadDetalle) => item.id !== propiedad.id && item.tipos_propiedad?.nombre === propiedad.tipos_propiedad?.nombre).slice(0, 3));
    }).catch(() => setSimilarProperties([]));
  }, [propiedad]);


  // Ordenar imágenes: principal primero, luego por orden
  const imagenes = propiedad?.imagenes_propiedad
    ? [...propiedad.imagenes_propiedad].sort((a, b) => {
        // Primero principal, luego por orden
        if (a.es_principal && !b.es_principal) return -1;
        if (!a.es_principal && b.es_principal) return 1;
        return a.orden - b.orden;
      })
    : [];

  // Funciones de navegación de imágenes con useCallback
  const nextImage = useCallback(() => {
    setCurrentImageIndex((prev) => (prev + 1) % imagenes.length);
  }, [imagenes.length]);

  const prevImage = useCallback(() => {
    setCurrentImageIndex((prev) => (prev - 1 + imagenes.length) % imagenes.length);
  }, [imagenes.length]);

  // Navegación por teclado
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (isGalleryOpen && imagenes.length > 1) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextImage();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevImage();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isGalleryOpen, imagenes.length, nextImage, prevImage]);

  // Dentro del modal de galería (isGalleryOpen)
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe left → next image
        nextImage();
      } else {
        // Swipe right → previous image
        prevImage();
      }
    }
    setTouchStartX(null);
  };

  // const { isLoaded } = useJsApiLoader({
  //   googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string,
  // });

  const lat = propiedad ? propiedad.latitud : undefined;
  const lng = propiedad ? propiedad.longitud : undefined;

  const operacionPrincipal = propiedad?.operaciones_propiedad?.[0];
  const tipoOperacionNombre = operacionPrincipal
    ? capitalizeAndFixAccent(
        tiposOperacion.find(t => t.id === (operacionPrincipal as unknown as { tipo_operacion_id: number }).tipo_operacion_id)?.nombre ||
        (operacionPrincipal as unknown as { tipo_operacion?: { nombre?: string } }).tipo_operacion?.nombre ||
        operacionPrincipal.tipos_operacion?.nombre ||
        'N/A'
      )
    : 'N/A';
  const caracteristicasPorTipo = propiedad?.propiedades_caracteristicas?.reduce((acc, item) => {
    const tipoId = item.caracteristicas.tipo_caracteristica?.id;
    const tipo = tiposCaracteristica.find(t => t.id === tipoId);
    const tipoNombre = tipo ? capitalizeTitle(tipo.nombre) : 'Otros';
    
    if (!acc[tipoNombre]) acc[tipoNombre] = [];
    acc[tipoNombre].push(capitalizeAndFixAccent(item.caracteristicas.nombre));
    return acc;
  }, {} as Record<string, string[]>) || {};

  useEffect(() => {
    if (!propiedad) return;

    const eventParams: Record<string, unknown> = {
      content_name: propiedad.titulo,
      content_type: 'product',
      content_ids: [propiedad.id],
      content_category: tipoOperacionNombre,
    };

    if (operacionPrincipal?.precio && operacionPrincipal.moneda) {
      eventParams.value = operacionPrincipal.precio;
      eventParams.currency = operacionPrincipal.moneda;
    }

    trackEvent('ViewContent', eventParams);
    trackViewProperty({
      property_id: propiedad.id,
      property_title: propiedad.titulo,
      property_type: propiedad.tipos_propiedad?.nombre,
      operation_type: tipoOperacionNombre,
      value: operacionPrincipal?.precio,
      currency: operacionPrincipal?.moneda,
    });
  }, [propiedad, operacionPrincipal?.precio, operacionPrincipal?.moneda, tipoOperacionNombre]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-6 lg:px-8">
        <div className="mx-auto max-w-7xl animate-pulse grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-[280px] sm:h-[440px] rounded-2xl bg-gray-200" />
          <div className="rounded-2xl bg-white p-6 space-y-4"><div className="h-5 w-24 rounded bg-gray-200" /><div className="h-10 w-3/4 rounded bg-gray-200" /><div className="h-5 w-full rounded bg-gray-200" /><div className="grid grid-cols-2 gap-3"><div className="h-14 rounded bg-gray-100" /><div className="h-14 rounded bg-gray-100" /></div><div className="h-12 rounded bg-gray-200" /></div>
        </div>
      </div>
    );
  }

  if (!propiedad) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <div className="text-center">
          <Home className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2 font-poppins">Propiedad no encontrada</h2>
          <p className="text-gray-600 font-montserrat">{error || 'La propiedad que buscas no existe o ha sido eliminada.'}</p>
        </div>
      </div>
    );
  }

  const formatPrice = (precio: number, moneda: string) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: moneda === 'USD' ? 'USD' : 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(precio);
  };

  

  const handleVisitFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const eventId = createEventId();
    const eventSourceUrl = window.location.href;
    const userAgent = navigator.userAgent;
    const { fbp, fbc } = getMetaCookies();
    
    // Construir información detallada de la propiedad para el cliente
    const propertyUrl = window.location.href;
    const operacionInfo = operacionPrincipal 
      ? `${tipoOperacionNombre} - ${formatPrice(operacionPrincipal.precio, operacionPrincipal.moneda)}`
      : 'Precio a consultar';
    
    const ubicacionCompleta = getPublicLocation(propiedad);

    // Construir características principales para el resumen
    const caracteristicasPrincipales = [];
    if (isValidNumber(propiedad.superficie_lote)) 
      caracteristicasPrincipales.push(`${formatNumber(propiedad.superficie_lote)}m² lote`);
    if (isValidNumber(propiedad.frente) && isValidNumber(propiedad.fondo)) 
      caracteristicasPrincipales.push(`${formatNumber(propiedad.frente)}x${formatNumber(propiedad.fondo)}m`);
    if (isValidNumber(propiedad.area_construida)) 
      caracteristicasPrincipales.push(`${formatNumber(propiedad.area_construida)}m² construidos`);
    if (isValidNumber(propiedad.habitaciones)) 
      caracteristicasPrincipales.push(`${formatNumber(propiedad.habitaciones)} habitaciones`);
    if (isValidNumber(propiedad.banos)) 
      caracteristicasPrincipales.push(`${formatNumber(propiedad.banos)} baños`);
    if (isValidNumber(propiedad.garages)) 
      caracteristicasPrincipales.push(`${formatNumber(propiedad.garages)} cocheras`);

    const mensajeCompleto = `🏠 SOLICITUD DE VISITA - NUEVA CONSULTA

═══════════════════════════════════════════════
📋 INFORMACIÓN DE LA PROPIEDAD
═══════════════════════════════════════════════

🏷️ Título: ${propiedad.titulo}

� Operación: ${operacionInfo}

🏠 Tipo: ${capitalizeAndFixAccent(propiedad.tipos_propiedad?.nombre) || 'No especificado'}

📍 Ubicación: ${ubicacionCompleta}

${caracteristicasPrincipales.length > 0 ? `🏗️ Características: ${caracteristicasPrincipales.join(' | ')}

` : ''}�🔗 VER PROPIEDAD COMPLETA: ${propertyUrl}


═══════════════════════════════════════════════
👤 DATOS DEL INTERESADO
═══════════════════════════════════════════════

👨‍💼 Nombre: ${visitForm.nombre}

📞 Teléfono: ${visitForm.celular}

📧 Email: ${visitForm.email}

📅 Fecha preferida: ${visitForm.fecha_preferida}

${visitForm.mensaje ? `

💬 Mensaje del cliente:
"${visitForm.mensaje}"

` : ''}

═══════════════════════════════════════════════
⚡ ACCIONES RÁPIDAS
═══════════════════════════════════════════════

📱 WhatsApp directo: https://wa.me/54${visitForm.celular.replace(/[^\d]/g, '')}

🏠 Ver propiedad: ${propertyUrl}

📧 Responder email: ${visitForm.email}


--
✨ Solicitud generada desde el sitio web de INICIO
🕐 Fecha y hora: ${new Date().toLocaleString('es-AR', { 
  timeZone: 'America/Argentina/Buenos_Aires',
  year: 'numeric',
  month: 'long', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}`;

    // Preparar datos en el formato que espera el backend (igual a ContactForm)
    const payload = {
      nombre: visitForm.nombre,
      apellido: '', // Campo vacío para solicitudes de visita
      telefono: visitForm.celular,
      email: visitForm.email,
      tipoInmueble: `Solicitud de visita - ${propiedad.titulo}`,
      mensaje: mensajeCompleto,
      property_id: propiedad.id,
      propertyId: propiedad.id,
      property_title: propiedad.titulo,
      tracking: buildTrackingEnvelope({
        event_id: eventId,
        event_source_url: eventSourceUrl,
        fbp,
        fbc,
        user_agent: userAgent,
        lead_type: 'form',
      }),
    };

	    // Usar el hook useApiRequest igual que ContactForm
	    let submitted = false;
	    let rejection: string | null = null;

	    await visitFormRequest(async () => {
	      try {
	        const { data: result } = await apiClient.post('/contactos', payload);
	        submitted = true;
	        return result;
	      } catch (err) {
	        rejection = contactRejectionMessage(err);
	        if (!rejection) throw err;
	      }
	    });
	
	    // Manejar resultado igual que ContactForm
	    if (submitted) {
      showToast('success', '¡Solicitud de visita enviada! Te contactaremos pronto para coordinar la visita.');
      trackEvent('Lead', {
        content_name: propiedad.titulo,
        content_category: tipoOperacionNombre,
        content_ids: [propiedad.id],
        lead_type: 'form',
      }, { eventID: eventId });
      trackGenerateLead({
        lead_type: 'form',
        property_id: propiedad.id,
        property_title: propiedad.titulo,
      });
      setVisitForm({
        nombre: '',
        celular: '',
        email: '',
        fecha_preferida: '',
        mensaje: ''
      });
    } else {
      showToast('error', rejection ?? `Error al enviar solicitud: ${visitFormError}`);
    }
  };

  // WhatsApp link con mensaje personalizado y link directo
  const propertyUrl = window.location.href;
  const propertyCode = propiedad.tokko_id || propiedad.id;
  const whatsappMessage = `Hola! Me interesa la propiedad ${propiedad.titulo} (código ${propertyCode}). ¿Podemos coordinar? ${propertyUrl}`;
  const whatsappLink = `https://wa.me/5493515155669?text=${encodeURIComponent(whatsappMessage)}`;
  const toggleFavorite = () => {
    const next = !isFavorite;
    setIsFavorite(next);
    localStorage.setItem(`inicio:favoritos:${propiedad.id}`, String(next));
    showToast('success', next ? 'Propiedad guardada en favoritos' : 'Propiedad quitada de favoritos');
  };
  const coveredArea = Number(propiedad.area_construida || 0);
  const totalArea = Number(propiedad.area_total || propiedad.superficie_lote || 0);
  const pricePerM2 = operacionPrincipal && (coveredArea || totalArea) ? operacionPrincipal.precio / (coveredArea || totalArea) : 0;
  const facts = [
    ...(coveredArea ? [{ label: `${formatNumber(coveredArea)} m² cubiertos`, icon: <Layers className="h-4 w-4" /> }] : []),
    ...(totalArea ? [{ label: `${formatNumber(totalArea)} m² totales`, icon: <Square className="h-4 w-4" /> }] : []),
    ...(isValidNumber(propiedad.habitaciones) ? [{ label: `${formatNumber(propiedad.habitaciones)} dormitorios`, icon: <Bed className="h-4 w-4" /> }] : []),
    ...(isValidNumber(propiedad.banos) ? [{ label: `${formatNumber(propiedad.banos)} baños`, icon: <Bath className="h-4 w-4" /> }] : []),
    ...(isValidNumber(propiedad.garages) ? [{ label: `${formatNumber(propiedad.garages)} cocheras`, icon: <Car className="h-4 w-4" /> }] : []),
    ...(isValidNumber(propiedad.frente) && isValidNumber(propiedad.fondo) ? [{ label: `${formatNumber(propiedad.frente)}x${formatNumber(propiedad.fondo)}m`, icon: <Ruler className="h-4 w-4" /> }] : []),
  ];



  return (
  <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed top-6 right-6 z-50 p-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 ${
          toast.type === 'success' 
            ? 'bg-green-500 text-white' 
            : 'bg-red-500 text-white'
        } animate-slide-in-right`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {toast.type === 'success' ? (
                <CheckCircle className="h-5 w-5 mr-2" />
              ) : (
                <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
            <button 
              onClick={() => setToast({ show: false, type: 'success', message: '' })}
              className="ml-3 text-white hover:text-gray-200"
              aria-label="Cerrar notificación"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Loader mientras se envía solicitud de visita */}
      {visitFormLoading && (
        <div className="fixed inset-0 bg-black/30 z-40 flex items-center justify-center">
          <div className="bg-white/80 rounded-xl shadow-xl p-8 flex flex-col items-center">
            <div className="animate-spin-slow mb-4">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#022550" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
            </div>
            <span className="text-lg text-[#022550] font-semibold">Enviando solicitud de visita...</span>
          </div>
        </div>
      )}
      
      {/* Modal de Galería Premium con Navegación por Teclado */}
      <Dialog.Root open={isGalleryOpen} onOpenChange={setIsGalleryOpen}>
        <Dialog.Portal>
        <Dialog.Content aria-describedby={undefined} className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center backdrop-blur-sm">
          <Dialog.Title className="sr-only">Galería de fotos de {propiedad.titulo}</Dialog.Title>
          {/* Botón cerrar mejorado */}
          <button
            onClick={() => setIsGalleryOpen(false)}
            className="absolute top-6 right-6 text-white hover:text-[#ec520b] z-10 bg-black/50 p-3 rounded-full hover:bg-black/70 transition-all duration-300"
            title="Cerrar (Esc)"
            aria-label="Cerrar galería"
          >
            <X className="h-6 w-6" />
          </button>
          
          {/* Indicador de navegación por teclado */}
          <div className="absolute top-6 left-6 text-white/70 text-sm bg-black/50 px-3 py-2 rounded-full">
            Usa ← → para navegar
          </div>
          
          <div className="relative w-full h-full flex items-center justify-center px-4">
            {imagenes.length > 0 && (
              <>
                {/* Imagen principal del modal */}
                <div
                  className="relative max-w-5xl max-h-[85vh] flex items-center justify-center"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  <ResponsiveImage
                    src={getImageUrl(imagenes[currentImageIndex], currentImageIndex)}
                    width={800}
                    height={600}
                    sizes="(max-width: 900px) 92vw, 800px"
                    alt={`${propiedad.titulo} - Imagen ${currentImageIndex + 1}`}
                    className="w-[min(92vw,800px)] h-auto max-h-[75vh] aspect-[4/3] object-contain rounded-xl shadow-2xl"
                    style={{ 
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(236, 82, 11, 0.3)' 
                    }}
                    onError={() => handleImageError(currentImageIndex)}
                    loading="lazy"
                  />
                </div>
                
                {/* Botones de navegación mejorados */}
                {imagenes.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 sm:left-8 top-1/2 transform -translate-y-1/2 bg-[#ec520b]/90 hover:bg-[#ec520b] text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 group"
                      title="Anterior (←)"
                      aria-label="Foto anterior"
                    >
                      <ArrowLeft className="h-6 w-6 group-hover:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 sm:right-8 top-1/2 transform -translate-y-1/2 bg-[#ec520b]/90 hover:bg-[#ec520b] text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 group"
                      title="Siguiente (→)"
                      aria-label="Foto siguiente"
                    >
                      <ArrowRight className="h-6 w-6 group-hover:scale-110 transition-transform" />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
          
          {/* Contador e indicadores mejorados */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-4">
            {/* Indicadores de página */}
            {imagenes.length > 1 && (
              <div className="flex gap-2">
                {imagenes.slice(0, Math.min(imagenes.length, 10)).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Ver foto ${index + 1}`}
                    aria-current={index === currentImageIndex}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentImageIndex
                        ? 'bg-[#ec520b] scale-125'
                        : 'bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
                {imagenes.length > 10 && (
                  <span className="text-white/60 text-sm ml-2">...</span>
                )}
              </div>
            )}
            
            {/* Contador de imágenes */}
            <div className="bg-black/70 text-white px-6 py-3 rounded-full font-semibold text-lg backdrop-blur-sm">
              {currentImageIndex + 1} de {imagenes.length}
            </div>
          </div>
        </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Main Content Mejorado */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Nueva Galería Mejorada: imagen principal grande + 2 miniaturas + contador */}
          <div className="order-2 lg:order-1 lg:col-span-2">
            {imagenes.length > 0 ? (
              <div className="space-y-3">
                {/* Imagen Principal - fluida en altura según pantalla */}
                <button
                  type="button"
                  aria-label={`Ver galería (${imagenes.length} fotos)`}
                  className="block w-full relative rounded-2xl overflow-hidden cursor-pointer group shadow-md border border-gray-200 h-[260px] sm:h-[360px] lg:h-[440px] bg-white"
                  onClick={() => { setCurrentImageIndex(0); setIsGalleryOpen(true); }}
                >
                  <ResponsiveImage
                    src={getImageUrl(imagenes[0], 0)}
                    alt={propiedad.titulo}
                    width={800}
                    height={440}
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={() => handleImageError(0)}
                    loading="eager"
                  />
                  {/* Overlay con degradado para mejor visibilidad del texto */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                  {/* Badge de Ver Galería - Mejorado */}
                  <div className="absolute top-4 right-4 bg-[#ec520b] text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg flex items-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                    <Eye className="h-4 w-4" />
                    Ver galería ({imagenes.length})
                  </div>
                </button>

                {/* Miniaturas - Solo 2 imágenes medianas + contador */}
                {imagenes.length > 1 && (
                  <div className="grid grid-cols-3 gap-3 h-[90px] sm:h-[120px]">
                    {/* Primera miniatura */}
                    {imagenes[1] && (
                      <button
                        type="button"
                        aria-label="Ver foto 2"
                        className="rounded-xl overflow-hidden cursor-pointer group relative shadow-sm border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-md"
                        onClick={() => { setCurrentImageIndex(1); setIsGalleryOpen(true); }}
                      >
                        <ResponsiveImage
                          src={getImageUrl(imagenes[1], 1)}
                          width={400}
                          height={240}
                          alt={`${propiedad.titulo} - Imagen 2`}
                          sizes="(max-width: 640px) 33vw, 22vw"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={() => handleImageError(1)}
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                      </button>
                    )}

                    {/* Segunda miniatura */}
                    {imagenes[2] && (
                      <button
                        type="button"
                        aria-label="Ver foto 3"
                        className="rounded-xl overflow-hidden cursor-pointer group relative shadow-sm border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-md"
                        onClick={() => { setCurrentImageIndex(2); setIsGalleryOpen(true); }}
                      >
                        <ResponsiveImage
                          src={getImageUrl(imagenes[2], 2)}
                          width={400}
                          height={240}
                          alt={`${propiedad.titulo} - Imagen 3`}
                          sizes="(max-width: 640px) 33vw, 22vw"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={() => handleImageError(2)}
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                      </button>
                    )}

                    {/* Botón Ver Más */}
                    <button
                      type="button"
                      aria-label="Ver todas las fotos"
                      className="rounded-xl cursor-pointer group relative shadow-sm bg-[#022550] text-white transition-shadow duration-300 hover:shadow-md flex flex-col items-center justify-center"
                      onClick={() => setIsGalleryOpen(true)}
                    >
                      <div className="text-center">
                        <div className="text-xl sm:text-2xl font-bold mb-0.5">+{imagenes.length - 3}</div>
                        <div className="text-xs font-medium opacity-90">más fotos</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-[260px] sm:h-[360px] bg-gray-50 rounded-2xl flex flex-col items-center justify-center border border-dashed border-gray-300">
                <Home className="h-16 w-16 text-gray-300 mb-3" />
                <p className="text-gray-400 text-base font-medium font-montserrat">Sin imágenes disponibles</p>
              </div>
            )}

            {/* Descripción debajo de las imágenes */}
            {propiedad.descripcion && (
              <div className="mt-6 bg-white rounded-2xl shadow-sm p-6 sm:p-8 border border-gray-200">
                <h2 className="text-2xl font-bold text-[#022550] mb-6 flex items-center gap-2 font-poppins">
                  <Eye className="h-6 w-6 text-[#ec520b]" />
                  Descripción
                </h2>
                <div 
                  className="font-montserrat prose prose-base max-w-none
                            prose-headings:font-poppins prose-headings:font-bold prose-headings:text-[#022550] prose-headings:mt-6 prose-headings:mb-3
                            prose-h1:text-2xl prose-h1:border-b-2 prose-h1:border-[#ec520b]/30 prose-h1:pb-2
                            prose-h2:text-xl prose-h2:border-b prose-h2:border-gray-200 prose-h2:pb-2
                            prose-h3:text-lg prose-h3:text-[#ec520b]
                            prose-h4:text-base prose-h4:text-gray-700 prose-h4:font-semibold
                            prose-p:text-gray-700 prose-p:text-base prose-p:leading-relaxed prose-p:mb-4
                            prose-strong:text-[#022550] prose-strong:font-semibold
                            prose-em:text-[#ec520b] prose-em:not-italic
                            prose-ul:my-3 prose-ul:list-disc prose-ul:pl-6
                            prose-ol:my-3 prose-ol:list-decimal prose-ol:pl-6
                            prose-li:text-gray-700 prose-li:text-base prose-li:mb-2 prose-li:leading-relaxed
                            prose-a:text-[#ec520b] prose-a:hover:text-[#022550] prose-a:transition-colors prose-a:underline
                            prose-blockquote:border-l-4 prose-blockquote:border-[#ec520b] prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-gray-600
                            prose-code:text-[#022550] prose-code:bg-gray-100 prose-code:px-1 prose-code:rounded"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(propiedad.descripcion) }}
                />
              </div>
            )}

            {/* Características agrupadas por tipo, bien separadas, con iconos */}
            {Object.keys(caracteristicasPorTipo).length > 0 && (
              <div className="mt-6 bg-white rounded-2xl shadow-sm p-6 sm:p-8 border border-gray-200">
                <h2 className="text-xl sm:text-2xl font-bold text-[#022550] mb-5 flex items-center gap-2 font-poppins">
                  <Check className="h-5 w-5 text-green-600" />
                  Características
                </h2>
                <div className="flex flex-col gap-5">
                  {Object.entries(caracteristicasPorTipo).map(([tipo, caracteristicas]) => (
                    <div key={tipo}>
                      <h3 className="text-sm font-semibold text-[#ec520b] uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
                        <Tag className="h-4 w-4" />
                        {capitalizeTitle(tipo)}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {caracteristicas.map((caracteristica, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1.5 bg-gray-50 text-gray-700 text-sm px-3 py-1.5 rounded-full border border-gray-200"
                          >
                            <Check className="h-3.5 w-3.5 text-green-600" />
                            {caracteristica}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mapa de ubicación - Leaflet */}
            {propiedad.latitud && propiedad.longitud && (
              <div className="mt-6 bg-white rounded-2xl shadow-sm p-4 sm:p-6 border border-gray-200">
                <h2 className="text-xl sm:text-2xl font-bold text-[#022550] mb-4 flex items-center gap-2 font-poppins">
                  <MapPin className="h-5 w-5 text-[#ec520b]" />
                  Ubicación
                </h2>
                <PropertyMap
                  latitude={propiedad.latitud}
                  longitude={propiedad.longitud}
                  title={propiedad.titulo}
                  address={getPublicLocation(propiedad)}
                  approximate={propiedad.direccionAproximada === true}
                  zoom={16}
                  height="400px"
                />
              </div>
            )}

            {similarProperties.length > 0 && (
              <section className="mt-6" aria-labelledby="similares-title">
                <div className="flex items-end justify-between mb-3"><div><p className="text-xs uppercase tracking-widest text-[#ec520b] font-semibold">También puede interesarte</p><h2 id="similares-title" className="text-xl font-bold text-[#022550] font-poppins">Propiedades similares</h2></div><a href="/propiedades" className="text-sm text-[#022550] underline underline-offset-4">Ver todas</a></div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {similarProperties.map((similar) => <a key={similar.id} href={`/propiedad/${similar.slug || similar.id}`} className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ec520b]"><div className="aspect-[4/3] bg-gray-100"><ResponsiveImage src={similar.imagenes_propiedad?.[0]?.url_imagen || propertyPlaceholder} alt={similar.titulo} width={400} height={300} sizes="(max-width: 640px) 100vw, 22vw" loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" /></div><div className="p-3"><p className="line-clamp-2 text-sm font-semibold text-[#022550]">{similar.titulo}</p><p className="mt-1 text-xs text-gray-500">{similar.ubicaciones?.ciudad || 'Ubicación a consultar'}</p></div></a>)}
                </div>
              </section>
            )}

          </div>

          {/* Property Info Section */}
          <div className="order-1 lg:order-2 lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6 lg:sticky lg:top-20">
              {/* Operación y compartir */}
              <div className="flex items-center justify-between mb-3">
                {tipoOperacionNombre && (
                  <span className="bg-[#ec520b] text-white px-3 py-1 rounded-full text-xs font-medium">
                    {tipoOperacionNombre}
                  </span>
                )}
                <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={async () => {
                    const shareUrl = window.location.href;
                    if (navigator.share) {
                      try {
                        await navigator.share({ title: propiedad.titulo, url: shareUrl });
                        return;
                      } catch {
                        // usuario canceló el share nativo, seguimos al fallback
                      }
                    }
                    try {
                      await navigator.clipboard.writeText(shareUrl);
                      showToast('success', 'Enlace copiado al portapapeles');
                    } catch {
                      // no-op: si tampoco hay clipboard, no bloqueamos la acción
                    }
                  }}
                  className="text-gray-400 hover:text-[#022550] transition-colors p-1.5 -mr-1.5"
                  aria-label="Compartir propiedad"
                  title="Compartir propiedad"
                >
                  <Share2 className="h-5 w-5" />
                </button>
                <button type="button" onClick={toggleFavorite} className={`p-1.5 transition-colors ${isFavorite ? 'text-[#ec520b]' : 'text-gray-400 hover:text-[#ec520b]'}`} aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'} title="Guardar favorito">
                  <Heart className="h-5 w-5" fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
                </div>
              </div>

              {/* Precio, protagonista */}
              {operacionPrincipal && (
                <div className="text-3xl font-bold text-[#022550] font-poppins">
                  {formatPrice(operacionPrincipal.precio, operacionPrincipal.moneda)}
                </div>
              )}
              {pricePerM2 > 0 && <p className="text-sm text-gray-500 mt-1">{formatPrice(pricePerM2, operacionPrincipal?.moneda || 'USD')} por m²</p>}
              <div className="mt-4 flex flex-wrap gap-2" aria-label="Datos principales de la propiedad">
                {facts.map((fact, index) => <span key={`${fact.label}-${index}`} className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700"><span className="text-[#ec520b]">{fact.icon}</span>{fact.label}</span>)}
              </div>
              {operacionPrincipal && !operacionPrincipal.disponible && (
                <p className="text-red-600 text-sm font-medium mt-1">No disponible</p>
              )}

              {/* Title and Location */}
              <h1 className="text-lg sm:text-xl font-semibold text-gray-800 mt-2 font-poppins">
                {propiedad.titulo}
              </h1>

              <div className="flex items-center text-gray-500 mt-1.5">
                <MapPin className="h-4 w-4 mr-1.5 text-[#ec520b] shrink-0" />
                <span className="text-sm">
                  {getPublicLocation(propiedad)}
                </span>
              </div>

              {propiedad.tipos_propiedad && (
                <p className="text-gray-400 text-xs uppercase tracking-wide mt-1">
                  {capitalizeAndFixAccent(propiedad.tipos_propiedad.nombre)}
                </p>
              )}

              {/* Action Buttons */}
              <div className="space-y-2.5 mt-5 mb-6">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClickWhatsApp({
                    location: 'property_detail_sidebar',
                    property_id: propiedad.id,
                    property_title: propiedad.titulo,
                  })}
                  className="w-full bg-[#25D366] hover:bg-[#1ebe57] text-white py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200 font-medium shadow-sm"
                >
                  <MessageCircle className="h-5 w-5" />
                  Consultar por WhatsApp
                </a>
                <a
                  href="#solicitar-visita"
                  className="w-full border border-[#022550] text-[#022550] hover:bg-[#022550] hover:text-white py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors duration-200 font-medium"
                >
                  <Calendar className="h-5 w-5" />
                  Agendar visita
                </a>
              </div>

              {/* Visit Form - Always Expanded */}
              <Card id="solicitar-visita" className="mb-2 border border-gray-200 shadow-sm rounded-2xl scroll-mt-24">
                <CardContent className="p-4 sm:p-5">
                  <h3 className="text-base font-semibold text-[#022550] mb-4 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#ec520b]" />
                    Solicitar visita
                  </h3>
                  <form onSubmit={handleVisitFormSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label htmlFor="visita-nombre" className="mb-1 block text-xs font-medium text-gray-700">Nombre completo</label>
                        <Input
                          id="visita-nombre"
                          placeholder="Nombre completo"
                          value={visitForm.nombre}
                          onChange={(e) => setVisitForm(prev => ({ ...prev, nombre: e.target.value }))}
                          required
                          className="border-gray-300 focus:border-[#ec520b] rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="visita-celular" className="mb-1 block text-xs font-medium text-gray-700">Teléfono</label>
                        <Input
                          id="visita-celular"
                          type="tel"
                          placeholder="Teléfono"
                          value={visitForm.celular}
                          onChange={(e) => setVisitForm(prev => ({ ...prev, celular: e.target.value }))}
                          required
                          className="border-gray-300 focus:border-[#ec520b] rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="visita-email" className="mb-1 block text-xs font-medium text-gray-700">Email</label>
                        <Input
                          id="visita-email"
                          type="email"
                          placeholder="Email"
                          value={visitForm.email}
                          onChange={(e) => setVisitForm(prev => ({ ...prev, email: e.target.value }))}
                          required
                          className="border-gray-300 focus:border-[#ec520b] rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="visita-fecha" className="mb-1 block text-xs font-medium text-gray-700">Fecha preferida para la visita</label>
                        <Input
                          id="visita-fecha"
                          type="date"
                          placeholder="Fecha preferida para la visita"
                          value={visitForm.fecha_preferida}
                          onChange={(e) => setVisitForm(prev => ({ ...prev, fecha_preferida: e.target.value }))}
                          required
                          className="border-gray-300 focus:border-[#ec520b] rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="visita-mensaje" className="mb-1 block text-xs font-medium text-gray-700">Mensaje adicional (opcional)</label>
                        <Textarea
                          id="visita-mensaje"
                          placeholder="Mensaje adicional (opcional)"
                          value={visitForm.mensaje}
                          onChange={(e) => setVisitForm(prev => ({ ...prev, mensaje: e.target.value }))}
                          rows={3}
                          className="border-gray-300 focus:border-[#ec520b] rounded-lg"
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-[#022550] hover:bg-[#ec520b] text-white transition-colors duration-200 rounded-lg"
                    >
                      <Calendar className="h-4 w-4 mr-2" />
                      Enviar solicitud
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Barra de acción fija en mobile: siempre visible, no depende de scroll para encontrar el CTA */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] px-3 py-2.5 flex gap-2">
          <a
            href="#solicitar-visita"
            className="flex-1 border border-[#022550] text-[#022550] py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium"
          >
            <Calendar className="h-4 w-4" />
            Agendar visita
          </a>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClickWhatsApp({
              location: 'property_detail_mobile_bar',
              property_id: propiedad.id,
              property_title: propiedad.titulo,
            })}
            className="flex-1 bg-[#25D366] hover:bg-[#1ebe57] text-white py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-sm font-medium"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
        {/* Espaciador para que la barra fija no tape contenido al final, solo en mobile */}
        <div className="lg:hidden h-16" />

        {/* 
        Mejoras implementadas en la galería:
        - Imagen principal extra grande (400px altura)
        - 2 miniaturas de buen tamaño (140px altura)
        - Botón +X más fotos con diseño premium
        - Navegación por teclado (← → Esc)
        - Modal mejorado con indicadores de página
        - Animaciones y transiciones suaves
        - Mejor accesibilidad y UX
      */}
      </div>

      {/* 
        Mejoras implementadas en la galería:
        - Imagen principal extra grande (400px altura)
        - 2 miniaturas de buen tamaño (140px altura)
        - Botón +X más fotos con diseño premium
        - Navegación por teclado (← → Esc)
        - Modal mejorado con indicadores de página
        - Animaciones y transiciones suaves
        - Mejor accesibilidad y UX
      */}

      {/* Floating WhatsApp Button - oculto en mobile, ahí lo reemplaza la barra fija inferior */}
	      <a
	        href={whatsappLink}
	        target="_blank"
	        rel="noopener noreferrer"
	        onClick={() => trackClickWhatsApp({
	          location: 'property_detail_floating',
	          property_id: propiedad.id,
	          property_title: propiedad.titulo,
	        })}
	        aria-label="Contactar por WhatsApp"
        className="hidden lg:flex fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-all duration-300 z-40 group"
	      >
        <MessageCircle className="h-6 w-6" />
        <span className="absolute bottom-full right-0 mb-2 px-3 py-1 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          Contactar por WhatsApp
        </span>
      </a>
    </div>
  );
};

export default PropertyDetail;

// Función helper para validar números (igual que en PropertyCard)
const isValidNumber = (value: string | number | null | undefined): boolean => {
  if (value === null || value === undefined || value === '') return false;
  const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
  return !isNaN(numValue) && numValue > 0;
};

const formatNumber = (value: string | number | null | undefined): string => {
  if (!isValidNumber(value)) return '';
  return typeof value === 'string' ? value : String(value);
};

const formatPriceStatic = (price: number, currency: string): string => new Intl.NumberFormat('es-AR', {
  style: 'currency', currency: currency === 'USD' ? 'USD' : 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 0,
}).format(price);






