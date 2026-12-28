import Heading from '@/components/layout/Heading';
import { useSiteContent } from '@/hooks/useSiteContent';

const FeaturedHeading = () => {
  const { title, subtitle } = useSiteContent('home.destacados');
  return <Heading eyebrow="Propiedades destacadas" title={title} subtitle={subtitle} />;
};

export default FeaturedHeading;
