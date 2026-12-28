import { Badge } from '@/components/ui/badge';
import { useSiteContent } from '@/hooks/useSiteContent';

const FeaturedHeading = () => {
  const { title, subtitle } = useSiteContent('home.destacados');

  return (
    <div className="text-center mb-6 sm:mb-10">
      <Badge variant="outline" className="mb-2">Propiedades Destacadas</Badge>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2 font-poppins break-words">
        {title}
      </h2>
      <p className="text-muted-foreground max-w-2xl mx-auto text-xs sm:text-base font-montserrat break-words">
        {subtitle}
      </p>
    </div>
  );
};

export default FeaturedHeading;
