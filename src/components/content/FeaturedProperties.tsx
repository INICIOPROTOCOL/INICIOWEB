import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import Section from '@/components/layout/Section';
import CardSkeletons from '@/components/listing/CardSkeletons';
import LoadError from '@/components/listing/LoadError';
import { useProperties } from '@/hooks/useProperties';
import FeaturedHeading from './FeaturedHeading';

const FeaturedProperties = () => {
  const { data, isPending, isError, refetch } = useProperties();
  const featured = (data ?? []).filter((p) => p.destacada).slice(0, 3);
  const grid = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <Section tone="muted">
      <FeaturedHeading />
      {isPending ? (
        <div className={grid}><CardSkeletons count={3} /></div>
      ) : isError ? (
        <LoadError onRetry={() => refetch()} />
      ) : featured.length === 0 ? (
        <p className="text-center text-ink-muted">No hay propiedades destacadas por ahora.</p>
      ) : (
        <div className={grid}>
          {featured.map((property) => <PropertyCard key={property.id} property={property} />)}
        </div>
      )}
      <div className="mt-10 text-center">
        <Link
          to="/propiedades"
          className="inline-flex min-h-touch items-center gap-2 rounded-control border-2 border-brand-navy px-6 font-semibold text-brand-navy transition-colors hover:bg-brand-navy hover:text-white"
        >
          Ver todas las propiedades
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </Section>
  );
};

export default FeaturedProperties;
