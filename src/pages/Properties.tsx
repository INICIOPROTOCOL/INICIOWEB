import { useEffect, useState, useRef } from 'react';
import { useApiRequest } from '@/hooks/useApiRequest';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import PropertyCard from '@/components/PropertyCard';
import ContactForm from '@/components/ContactForm';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { MessageCircle, Home, ChevronUp, Filter, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useSiteContent } from '@/hooks/useSiteContent';
import { waHref } from '@/lib/contact';
import heroImage from '@/assets/hero-bg.jpg';
import { apiClient } from '@/lib/apiClient';
import { useNavigate, useLocation } from 'react-router-dom';
import { trackClickWhatsApp } from '@/utils/googleAnalytics';

interface Propiedad {
  id: number;
  tokko_id?: number | null;
  slug: string;
  origen?: string;
  destacada?: boolean;
  titulo: string;
  descripcion?: string;
  area_construida?: number;
  area_total?: number;
  habitaciones?: number;
  banos?: number;
  garages?: number;
  direccion: string;
  latitud?: number;
  longitud?: number;
  estado_propiedad: 'disponible' | 'vendido' | 'alquilado' | 'reservado';
  fecha_publicacion: string;
  agente_id: number;
  tipo_propiedad_id: number;
  ubicacion_id: number;
  tipos_propiedad: {
    id: number;
    nombre: string;
  };
  ubicaciones: {
    id: number;
    pais: string;
    provincia: string;
    ciudad: string;
    barrio?: string;
  };
  imagenes_propiedad: Array<{
    id: number;
    url_imagen: string;
    es_principal: boolean;
    orden: number;
  }>;
  propiedades_caracteristicas: Array<{
    id: number;
    caracteristicas: {
      id: number;
      nombre: string;
    };
  }>;
  operaciones_propiedad: Array<{
    id: number;
    precio: number;
    moneda: string;
    tipos_operacion: {
      id: number;
      nombre: string;
    };
  }>;
}


const Properties = () => {
  const { whatsapp } = useSiteContent('contacto');
  useScrollToTop(); // Hook para scroll automático al inicio al cambiar de página
  const location = useLocation();
  const navigate = useNavigate();
  const [habitaciones, setHabitaciones] = useState('');
  const [tipo, setTipo] = useState('');
  const [operacion, setOperacion] = useState('');
  const [precioMin, setPrecioMin] = useState('');
  const [precioMax, setPrecioMax] = useState('');
  const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState('');
  const [sortBy, setSortBy] = useState('relevancia');
  const [tiposPropiedad, setTiposPropiedad] = useState<{ id: number; nombre: string }[]>([]);
  const [ubicaciones, setUbicaciones] = useState<{ ciudad: string; provincia: string; departamento?: string | null; cantidadUbicaciones?: number; cantidadPropiedades?: number }[]>([]);
  const [tiposOperacion, setTiposOperacion] = useState<{ id: number; nombre: string }[]>([]);
  const { data, loading, error, request } = useApiRequest<Propiedad[] | { properties?: Propiedad[] }>({ retries: 2, retryDelay: 1500 });
  const propiedades = Array.isArray(data)
  ? data
  : (data && Array.isArray(data.properties) ? data.properties : []);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Detecta si es mobile
  const isMobile = window.innerWidth < 1024; // o usa un hook de media query

  // Keep a mounted flag to prevent state updates on unmounted component
  useEffect(() => {
    let mounted = true;

    const fetchMeta = async () => {
      try {
        const [tiposRes, ubicacionesRes, tiposOperacionRes] = await Promise.all([
          apiClient.get(`/tipos`),
          apiClient.get(`/ubicaciones/ciudades-unicas`), // Nuevo endpoint sin duplicados
          apiClient.get(`/tipos-operacion`),
        ]);
        if (!mounted) return;
        const ubicacionesData = ubicacionesRes.data || [];
        
        setTiposPropiedad(tiposRes.data || []);
        setUbicaciones(ubicacionesData);
        setTiposOperacion(tiposOperacionRes.data || []);
      } catch (err) {
        // ignore
      }
    };

    const fetchProps = async () => {
      await request(async () => {
        // ✅ Endpoint 1: Listar propiedades
        const propiedadesRes = await apiClient.get(`/propiedades`);
        if (!mounted) return [];
        
        localStorage.setItem('propiedades', JSON.stringify(propiedadesRes.data || []));
        return propiedadesRes.data || [];
      });
    };

    fetchMeta();
    fetchProps();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    setOperacion(queryParams.get('operacion') || '');
    setTipo(queryParams.get('tipo') || '');
    setUbicacionSeleccionada(queryParams.get('ubicacion') || '');
  }, [location.search]);

  // Debounced update of query params.
  const debounceRef = useRef<number | null>(null);
  const updateQueryParams = (key: string, value: string | number) => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      const queryParams = new URLSearchParams(window.location.search);
      if (value === '' || value === 0) {
        queryParams.delete(key);
      } else {
        queryParams.set(key, String(value));
      }
      navigate(`?${queryParams.toString()}`, { replace: true });
    }, 400) as unknown as number;
  };

  // Clear debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, []);

  // Handle scroll to show/hide scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setShowScrollTop(scrollY > 400); // Show after scrolling 400px
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleOperacionChange = (value: string) => {
    // treat '0' as clear/empty
    const normalized = value === '0' || value === '' ? '' : String(Number(value));
    setOperacion(normalized);
    updateQueryParams('operacion', normalized === '' ? '' : Number(normalized));
  };

  const handleTipoChange = (value: string) => {
    const normalized = value === '0' || value === '' ? '' : String(Number(value));
    setTipo(normalized);
    updateQueryParams('tipo', normalized === '' ? '' : Number(normalized));
  };

  const handleUbicacionChange = (value: string) => {
    const normalized = value === '0' || value === '' ? '' : value; // Usar ciudad como string
    setUbicacionSeleccionada(normalized);
    updateQueryParams('ubicacion', normalized);
  };

  const clearFilters = () => {
    setOperacion('');
    setTipo('');
    setUbicacionSeleccionada('');
    setHabitaciones('');
    setPrecioMin('');
    setPrecioMax('');
    navigate('/propiedades', { replace: true });
  };

  // Contar filtros activos
  const getActiveFiltersCount = () => {
    let count = 0;
    if (operacion) count++;
    if (tipo) count++;
    if (ubicacionSeleccionada) count++;
    if (habitaciones) count++;
    if (precioMin || precioMax) count++;
    return count;
  };

  // Helpers to get display names for chips
  const getOperacionName = (idStr: string) => {
    if (!idStr) return '';
    const id = Number(idStr);
    // Business mapping: show 'Comprar' for id === 2 (frontend label for users)
    if (id === 4) return 'Compra';
    const found = tiposOperacion.find(t => t.id === id);
    return found ? found.nombre : idStr;
  };

  // Helper to robustly extract operation type id from various backend shapes
  const getOperacionId = (op: unknown): number | undefined => {
    if (!op || typeof op !== 'object') return undefined;
    const rec = op as Record<string, unknown>;
    const tipoOper = rec['tipo_operacion'];
    if (tipoOper && typeof tipoOper === 'object') {
      const id = (tipoOper as Record<string, unknown>)['id'];
      if (typeof id === 'number') return id;
    }
    const tipoOperId = rec['tipo_operacion_id'];
    if (typeof tipoOperId === 'number') return tipoOperId;
    const tiposOper = rec['tipos_operacion'];
    if (tiposOper && typeof tiposOper === 'object') {
      const id = (tiposOper as Record<string, unknown>)['id'];
      if (typeof id === 'number') return id;
    }
    const tipoOperNumber = rec['tipo_operacion'];
    if (typeof tipoOperNumber === 'number') return tipoOperNumber;
    return undefined;
  };

  const getTipoName = (idStr: string) => {
    if (!idStr) return '';
    const id = Number(idStr);
    const found = tiposPropiedad.find(t => t.id === id);
    return found ? found.nombre : idStr;
  };

  const getUbicacionName = (ciudadStr: string) => {
    if (!ciudadStr) return '';
    const found = ubicaciones.find(u => u.ciudad === ciudadStr);
    return found ? `${found.ciudad} (${found.provincia})` : ciudadStr;
  };

  const filteredProperties = propiedades.filter(p => {
    const matchesOperacion = !operacion || (
      p.operaciones_propiedad?.some(op => {
        const opId = getOperacionId(op);
        return opId !== undefined && opId === Number(operacion);
      })
    );

    const matchesTipo = !tipo || p.tipos_propiedad?.id === Number(tipo);

    const matchesUbicacion = !ubicacionSeleccionada || p.ubicaciones?.ciudad === ubicacionSeleccionada;

    const matchesHabitaciones = !habitaciones || (p.habitaciones ?? 0) === Number(habitaciones);

    const matchesPrecio = (!precioMin && !precioMax) || (
      p.operaciones_propiedad?.some(op => {
        const precio = op.precio ?? 0;
        return (!precioMin || precio >= Number(precioMin)) &&
               (!precioMax || precio <= Number(precioMax));
      })
    );

    return matchesOperacion && matchesTipo && matchesUbicacion && matchesHabitaciones && matchesPrecio;
  });

  const getPrecioOperacion = (p: Propiedad) => p.operaciones_propiedad?.[0]?.precio ?? 0;

  const sortedProperties = [...filteredProperties].sort((a, b) => {
    if (sortBy === 'precio_asc') return getPrecioOperacion(a) - getPrecioOperacion(b);
    if (sortBy === 'precio_desc') return getPrecioOperacion(b) - getPrecioOperacion(a);
    if (sortBy === 'recientes') {
      return new Date(b.fecha_publicacion).getTime() - new Date(a.fecha_publicacion).getTime();
    }
    // Relevancia (default): destacadas primero, preservando el orden original entre ellas.
    return (b.destacada ? 1 : 0) - (a.destacada ? 1 : 0);
  });

  // production-ready: no debug output


  return (
    <div className="min-h-screen">
      {/* Header compacto: presenta la sección sin ocupar media pantalla ni competir con el listado */}
      <section className="bg-[#022550] py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white font-poppins">
              Propiedades
            </h1>
            <p className="hidden sm:block text-sm text-white/70 font-montserrat mt-0.5">
              Explorá nuestra selección exclusiva
            </p>
          </div>
          <span className="text-sm text-white/80 font-montserrat whitespace-nowrap">
            {loading ? '...' : `${sortedProperties.length} ${sortedProperties.length === 1 ? 'propiedad' : 'propiedades'}`}
          </span>
        </div>
      </section>

      {/* Barra de filtros - compacta y sticky, no le roba protagonismo al listado */}
      <section className="sticky top-16 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          {/* Mobile: botón de filtros + orden, todo en una fila compacta */}
          <div className="flex lg:hidden items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-[#022550] text-[#022550] hover:bg-[#022550] hover:text-white flex-1"
              onClick={() => setShowFiltersModal(true)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtros
              {getActiveFiltersCount() > 0 && (
                <span className="ml-2 bg-[#ec520b] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getActiveFiltersCount()}
                </span>
              )}
            </Button>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger aria-label="Ordenar" className="w-[150px] h-9 bg-white border-gray-300 text-gray-800 text-xs">
                <SelectValue placeholder="Ordenar" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="relevancia">Relevancia</SelectItem>
                  <SelectItem value="recientes">Más recientes</SelectItem>
                  <SelectItem value="precio_asc">Precio: menor a mayor</SelectItem>
                  <SelectItem value="precio_desc">Precio: mayor a menor</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Desktop: filtros inline, compactos, en una sola fila */}
          <div className="hidden lg:flex gap-2.5 items-center">
            <Select value={operacion} onValueChange={handleOperacionChange}>
              <SelectTrigger aria-label="Operación" className="w-[145px] h-9 bg-white border-gray-300 text-gray-800 text-sm">
                <SelectValue placeholder="Operación" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="0">Todas las operaciones</SelectItem>
                  {tiposOperacion.map(op => (
                    <SelectItem key={op.id} value={String(op.id)}>{op.id === 4 ? 'Compra' : op.nombre}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={tipo} onValueChange={handleTipoChange}>
              <SelectTrigger aria-label="Tipo de propiedad" className="w-[140px] h-9 bg-white border-gray-300 text-gray-800 text-sm">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="0">Todos los tipos</SelectItem>
                  {tiposPropiedad.map(tp => (
                    <SelectItem key={tp.id} value={String(tp.id)}>{tp.nombre}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={ubicacionSeleccionada} onValueChange={handleUbicacionChange}>
              <SelectTrigger aria-label="Ubicación" className="w-[170px] h-9 bg-white border-gray-300 text-gray-800 text-sm">
                <SelectValue placeholder="Ubicación" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="0">Todas las ubicaciones</SelectItem>
                  {ubicaciones.map((ubi, index) => (
                    <SelectItem key={`${ubi.ciudad}-${ubi.provincia}-${ubi.departamento}-${index}`} value={ubi.ciudad}>
                      {`${ubi.ciudad} (${ubi.provincia})`}
                      {ubi.cantidadPropiedades !== undefined && ubi.cantidadPropiedades > 0 && (
                        <span className="text-xs text-gray-400 ml-2">
                          • {ubi.cantidadPropiedades} {ubi.cantidadPropiedades === 1 ? 'prop.' : 'props.'}
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={habitaciones} onValueChange={(v) => setHabitaciones(v === '0' ? '' : v)}>
              <SelectTrigger aria-label="Habitaciones" className="w-[115px] h-9 bg-white border-gray-300 text-gray-800 text-sm">
                <SelectValue placeholder="Habitaciones" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="0">Habitaciones</SelectItem>
                  {[1,2,3,4,5,6,7,8].map(n => (
                    <SelectItem key={n} value={String(n)}>{String(n)}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <div className="flex gap-1.5 items-center">
              <input
                type="number"
                className="w-20 border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-gray-800"
                aria-label="Precio mínimo"
                placeholder="Mín."
                value={precioMin}
                onChange={e => setPrecioMin(e.target.value)}
                min={0}
              />
              <span className="text-gray-400">-</span>
              <input
                type="number"
                className="w-20 border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm text-gray-800"
                aria-label="Precio máximo"
                placeholder="Máx."
                value={precioMax}
                onChange={e => setPrecioMax(e.target.value)}
                min={0}
              />
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger aria-label="Ordenar por" className="w-[170px] h-9 bg-white border-gray-300 text-gray-800 text-sm ml-auto">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="relevancia">Relevancia</SelectItem>
                  <SelectItem value="recientes">Más recientes</SelectItem>
                  <SelectItem value="precio_asc">Precio: menor a mayor</SelectItem>
                  <SelectItem value="precio_desc">Precio: mayor a menor</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active Filters Chips (solo si hay filtros activos) - dentro de la misma barra, sin sección aparte */}
        {getActiveFiltersCount() > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2.5 flex items-center gap-2 flex-wrap border-t border-gray-100 pt-2.5">
            <div className="flex flex-wrap gap-1.5">
              {operacion && (
                <span className="bg-[#ec520b] text-white px-2.5 py-0.5 rounded-full text-xs flex items-center">
                  {getOperacionName(operacion)}
                  <button type="button" aria-label="Quitar filtro de operación" onClick={() => handleOperacionChange('')} className="ml-1.5 hover:text-gray-200">×</button>
                </span>
              )}
              {tipo && (
                <span className="bg-[#ec520b] text-white px-2.5 py-0.5 rounded-full text-xs flex items-center">
                  {getTipoName(tipo)}
                  <button type="button" aria-label="Quitar filtro de tipo" onClick={() => handleTipoChange('')} className="ml-1.5 hover:text-gray-200">×</button>
                </span>
              )}
              {ubicacionSeleccionada && (
                <span className="bg-[#ec520b] text-white px-2.5 py-0.5 rounded-full text-xs flex items-center">
                  {getUbicacionName(ubicacionSeleccionada)}
                  <button type="button" aria-label="Quitar filtro de ubicación" onClick={() => handleUbicacionChange('')} className="ml-1.5 hover:text-gray-200">×</button>
                </span>
              )}
              {habitaciones && (
                <span className="bg-[#ec520b] text-white px-2.5 py-0.5 rounded-full text-xs flex items-center">
                  {habitaciones} hab.
                  <button type="button" aria-label="Quitar filtro de habitaciones" onClick={() => setHabitaciones('')} className="ml-1.5 hover:text-gray-200">×</button>
                </span>
              )}
              {(precioMin || precioMax) && (
                <span className="bg-[#ec520b] text-white px-2.5 py-0.5 rounded-full text-xs flex items-center">
                  {precioMin || '0'} - {precioMax || '∞'}
                  <button type="button" aria-label="Quitar filtro de precio" onClick={() => { setPrecioMin(''); setPrecioMax(''); }} className="ml-1.5 hover:text-gray-200">×</button>
                </span>
              )}
            </div>
            <button
              onClick={clearFilters}
              className="text-xs text-gray-500 hover:text-gray-700 underline ml-auto"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </section>

  {/* Results Section - las cards son el foco visual, con espacio para respirar */}
  <section className="py-8 sm:py-10 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            /* Loader */
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-[#ec520b] rounded-full animate-spin"></div>
                <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-[#022550] rounded-full animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}></div>
              </div>
              <p className="mt-4 text-gray-600 font-medium font-montserrat">Cargando propiedades...</p>
              <p className="text-sm text-gray-500 mt-2 font-montserrat">Esto puede tomar unos segundos</p>
            </div>
          ) : sortedProperties.length > 0 ? (
            <div className="grid gap-6 sm:gap-7 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {sortedProperties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Home className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2 font-poppins">
                No hay propiedades que coincidan con los filtros
              </h3>
              <p className="text-gray-600 mb-4 font-montserrat">
                Intenta modificar los filtros para ver más resultados
              </p>
              <button
                onClick={clearFilters}
                className="mt-4 bg-[#ec520b] hover:bg-[#022550] text-white px-4 py-2 rounded-lg text-sm"
              >
                Ver todas las propiedades
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-r from-[#ec520b]/10 to-[#022550]/10 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#ec520b]/20 rounded-full -translate-y-12 translate-x-12"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-[#022550]/20 rounded-full translate-y-8 -translate-x-8"></div>
            
            <div className="relative z-10">
              <div className="w-16 h-16 bg-[#022550] rounded-full flex items-center justify-center mx-auto mb-6">
                <Home className="h-8 w-8 text-white" />
              </div>
              
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 font-poppins">
                ¿No encontraste lo que buscabas?
              </h3>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto font-montserrat">
                Nuestro equipo puede ayudarte a encontrar la propiedad perfecta. Contáctanos y recibe atención personalizada.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  asChild
                  size="lg"
                  className="bg-[#022550] hover:bg-[#ec520b] transform hover:scale-105 transition-all duration-300 border-0"
                >
                  <a 
                    href={waHref(whatsapp, 'Hola, no encontré la propiedad que busco, ¿pueden ayudarme?')}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackClickWhatsApp({ location: 'properties_empty_state' })}
                  >
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Contactar por WhatsApp
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* debug panel removed */}

      {/* ContactForm para consultas */}
      <ContactForm 
        title="¿Tenés alguna consulta sobre las propiedades?"
        subtitle="Nuestro equipo está listo para ayudarte a encontrar tu hogar ideal"
        badge="Consultas"
        showContactInfo={true}
        backgroundImage={heroImage}
      />

      {/* Botones Flotantes */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        {/* Botón Scroll to Top */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="group flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-[#022550] to-[#033366] hover:from-[#ec520b] hover:to-[#ff6b1a] text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300"
            aria-label="Volver arriba"
          >
            <ChevronUp className="h-6 w-6 sm:h-7 sm:w-7" />
            
            <span className="absolute right-full mr-4 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
              Volver arriba
              <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-gray-900"></span>
            </span>
          </button>
        )}
        
        {/* Botón WhatsApp */}
        <a
          href={waHref(whatsapp, 'Hola, quiero información sobre las propiedades disponibles')}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackClickWhatsApp({ location: 'properties_floating' })}
          className="group flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300"
          aria-label="Contactar por WhatsApp"
        >
          <MessageCircle className="h-7 w-7 sm:h-8 sm:w-8" />
          
          <span className="absolute right-full mr-4 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none">
            ¡Consultanos por WhatsApp!
            <span className="absolute left-full top-1/2 -translate-y-1/2 border-4 border-transparent border-l-gray-900"></span>
          </span>
        </a>
      </div>

      {/* Modal de filtros para mobile */}
      <Dialog open={showFiltersModal} onOpenChange={setShowFiltersModal}>
        <DialogContent className="max-w-md w-full mx-auto rounded-2xl p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-lg font-poppins px-6 pt-6">Filtrar propiedades</DialogTitle>
          </DialogHeader>
          <div className="p-6">
            <div className="flex flex-col gap-4 items-stretch">
              {/* Tipo de Operación */}
              <div>
                <label htmlFor="filtro-operacion" className="block text-sm font-medium text-gray-700 mb-2 font-montserrat">
                  Tipo de Operación
                </label>
                <Select value={operacion} onValueChange={handleOperacionChange}>
                  <SelectTrigger id="filtro-operacion" className="w-full bg-white border-gray-300 text-gray-800">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="0">Todas</SelectItem>
                      {tiposOperacion.map(op => (
                        <SelectItem key={op.id} value={String(op.id)}>{op.id === 4 ? 'Compra' : op.nombre}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Tipo de Propiedad */}
              <div>
                <label htmlFor="filtro-tipo" className="block text-sm font-medium text-gray-700 mb-2 font-montserrat">
                  Tipo de Propiedad
                </label>
                <Select value={tipo} onValueChange={handleTipoChange}>
                  <SelectTrigger id="filtro-tipo" className="w-full bg-white border-gray-300 text-gray-800">
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="0">Todos los tipos</SelectItem>
                      {tiposPropiedad.map(tp => (
                        <SelectItem key={tp.id} value={String(tp.id)}>{tp.nombre}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Ubicación */}
              <div>
                <label htmlFor="filtro-ubicacion" className="block text-sm font-medium text-gray-700 mb-2 font-montserrat">
                  Ubicación
                </label>
                <Select value={ubicacionSeleccionada} onValueChange={handleUbicacionChange}>
                  <SelectTrigger id="filtro-ubicacion" className="w-full bg-white border-gray-300 text-gray-800">
                    <SelectValue placeholder="Todas las ubicaciones" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="0">Todas las ubicaciones</SelectItem>
                      {ubicaciones.map((ubi, index) => (
                        <SelectItem key={`modal-${ubi.ciudad}-${ubi.provincia}-${ubi.departamento}-${index}`} value={ubi.ciudad}>
                          {`${ubi.ciudad} (${ubi.provincia})`}
                          {ubi.cantidadPropiedades !== undefined && ubi.cantidadPropiedades > 0 && (
                            <span className="text-xs text-gray-400 ml-2">
                              • {ubi.cantidadPropiedades} {ubi.cantidadPropiedades === 1 ? 'prop.' : 'props.'}
                            </span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Habitaciones */}
              <div>
                <label htmlFor="filtro-habitaciones" className="block text-sm font-medium text-gray-700 mb-2 font-montserrat">
                  Habitaciones
                </label>
                <Select value={habitaciones} onValueChange={(v) => setHabitaciones(v === '0' ? '' : v)}>
                  <SelectTrigger id="filtro-habitaciones" className="w-full bg-white border-gray-300 text-gray-800">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="0">Todas</SelectItem>
                      {[1,2,3,4,5,6,7,8].map(n => (
                        <SelectItem key={n} value={String(n)}>{String(n)}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Precio */}
              <div>
                <label htmlFor="filtro-precio" className="block text-sm font-medium text-gray-700 mb-2 font-montserrat">
                  Precio (rango)
                </label>
                <div className="flex gap-2">
                  <input
                    id="filtro-precio"
                    type="number"
                    className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800"
                    aria-label="Precio mínimo"
                    placeholder="Mín"
                    value={precioMin}
                    onChange={e => setPrecioMin(e.target.value)}
                    min={0}
                  />
                  <span className="self-center text-gray-400">-</span>
                  <input
                    type="number"
                    className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-800"
                    aria-label="Precio máximo"
                    placeholder="Máx"
                    value={precioMax}
                    onChange={e => setPrecioMax(e.target.value)}
                    min={0}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button
                className="bg-[#ec520b] text-white px-6 py-2 rounded-lg"
                onClick={() => setShowFiltersModal(false)}
              >
                Aplicar filtros
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Properties;

