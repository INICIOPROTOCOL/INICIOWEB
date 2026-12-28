import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import ContactForm from '@/components/ContactForm';
import Container from '@/components/layout/Container';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import CardSkeletons from '@/components/listing/CardSkeletons';
import FilterFields from '@/components/listing/FilterFields';
import LoadError from '@/components/listing/LoadError';
import SelectField from '@/components/listing/SelectField';
import { useProperties } from '@/hooks/useProperties';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import {
  activeFilters, filterOptions, filterProperties, FILTER_KEYS, readFilters, SORT_OPTIONS, writeFilters, type Filters,
} from '@/lib/propertyFilters';

const FilterSheet = lazy(() => import('@/components/listing/FilterSheet'));

// Se muestran de a tandas: menos fotos y menos trabajo al abrir el listado.
const PAGE_SIZE = 9;
const plural = (n: number) => `${n} ${n === 1 ? 'propiedad' : 'propiedades'}`;

const Properties = () => {
  useScrollToTop();
  const [params, setParams] = useSearchParams();
  const { data, isPending, isError, refetch } = useProperties();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetUsed, setSheetUsed] = useState(false);
  if (sheetOpen && !sheetUsed) setSheetUsed(true);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const gridRef = useRef<HTMLDivElement>(null);

  // La URL es la unica fuente de verdad: atras, recargar y compartir conservan la busqueda.
  const filters = readFilters(params);
  const options = useMemo(() => filterOptions(data ?? []), [data]);
  const results = filterProperties(data ?? [], filters);
  const chips = activeFilters(filters, options);
  const update = (changes: Partial<Filters>) => {
    setVisible(PAGE_SIZE);
    setParams(writeFilters(params, changes), { replace: true });
  };
  const clear = () => update(Object.fromEntries(FILTER_KEYS.map((key) => [key, ''])));

  // La tarjeta carga sus fotos en diferido; las primeras se ven sin scrollear.
  useLayoutEffect(() => {
    gridRef.current?.querySelectorAll('img').forEach((img, i) => {
      if (i > 1) return;
      img.loading = 'eager';
      img.setAttribute('fetchpriority', i === 0 ? 'high' : 'auto');
    });
  });

  return (
    <div className="bg-brand-navy-50">
      <section className="bg-brand-navy py-6 text-white">
        <Container>
          <h1 className="font-poppins text-h2 font-bold">Propiedades</h1>
          <p className="text-white/85">En venta y alquiler en Sierras Chicas y Córdoba.</p>
        </Container>
      </section>

      <div className="sticky top-header z-30 border-b border-slate-200 bg-white shadow-card">
        <Container className="py-3">
          <div className="flex items-end gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-control border-2 border-brand-navy font-semibold text-brand-navy"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filtros{chips.length > 0 && ` (${chips.length})`}
            </button>
            {sheetUsed && (
              <Suspense fallback={null}>
                <FilterSheet
                  open={sheetOpen}
                  onOpenChange={setSheetOpen}
                  filters={filters}
                  options={options}
                  onChange={update}
                  onClear={clear}
                  resultsLabel={plural(results.length)}
                />
              </Suspense>
            )}
            <SelectField label="Ordenar" hideLabel value={filters.orden} options={SORT_OPTIONS} onChange={(orden) => update({ orden })} className="flex-1" />
          </div>
          <div className="hidden grid-cols-6 gap-3 lg:grid">
            <FilterFields filters={filters} options={options} onChange={update} />
          </div>
        </Container>
      </div>

      <Container className="py-6 sm:py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="font-semibold text-brand-navy">
            {isPending ? 'Buscando propiedades…' : isError ? '' : plural(results.length)}
          </p>
          <SelectField label="Ordenar por" hideLabel value={filters.orden} options={SORT_OPTIONS} onChange={(orden) => update({ orden })} className="hidden w-60 lg:block" />
        </div>

        {chips.length > 0 && (
          <ul aria-label="Filtros activos" className="mb-5 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={() => update({ [chip.key]: '' })}
                  aria-label={`Quitar filtro ${chip.label}`}
                  className="flex min-h-touch items-center gap-2 rounded-full bg-brand-navy px-4 text-sm font-semibold text-white"
                >
                  {chip.label}
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clear} className="min-h-touch px-2 text-sm font-semibold text-brand-navy underline">
                Limpiar todo
              </button>
            </li>
          </ul>
        )}

        <h2 className="sr-only">Resultados</h2>
        {isError ? (
          <LoadError onRetry={() => refetch()} />
        ) : !isPending && results.length === 0 ? (
          <div className="rounded-card border border-slate-200 bg-white px-6 py-12 text-center">
            <SearchX className="mx-auto h-12 w-12 text-ink-muted" aria-hidden="true" />
            <p className="mt-4 font-poppins text-h3 font-semibold text-brand-navy">No hay propiedades con esos filtros</p>
            <p className="mt-2 text-ink-muted">Probá quitar alguno, o contanos qué buscás y te ayudamos.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" onClick={clear} className="min-h-touch rounded-control border-2 border-brand-navy px-6 font-semibold text-brand-navy">
                Ver todas las propiedades
              </button>
              <WhatsAppButton location="properties_empty_state" message="Hola, no encontré la propiedad que busco, ¿pueden ayudarme?" />
            </div>
          </div>
        ) : (
          <div ref={gridRef} className="grid min-h-[60vh] content-start gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {isPending ? <CardSkeletons /> : results.slice(0, visible).map((property) => <PropertyCard key={property.id} property={property} />)}
          </div>
        )}
        {!isPending && !isError && results.length > visible && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisible((n) => n + PAGE_SIZE)}
              className="min-h-touch rounded-control border-2 border-brand-navy px-8 font-semibold text-brand-navy hover:bg-brand-navy hover:text-white"
            >
              Ver más propiedades ({results.length - visible})
            </button>
          </div>
        )}
      </Container>

      <ContactForm
        title="¿Tenés alguna consulta sobre las propiedades?"
        subtitle="Nuestro equipo está listo para ayudarte a encontrar tu hogar ideal."
        badge="Consultas"
      />
    </div>
  );
};

export default Properties;
