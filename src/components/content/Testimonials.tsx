import { Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useSiteContent } from '@/hooks/useSiteContent';

const Testimonials = () => {
  const { items } = useSiteContent('home.testimonios');
  if (items.length === 0) return null;

  return (
    <section className="py-8 sm:py-12 bg-[#FFF4E5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#022550] text-center mb-8 font-poppins">
          Lo que dicen nuestros clientes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {items.map((item, index) => (
            <Card key={index} className="bg-white border-0 shadow-lg min-w-0">
              <CardContent className="p-6 break-words [overflow-wrap:anywhere]">
                <div className="flex gap-1 mb-3" aria-label={`${item.rating} de 5 estrellas`} role="img">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-4 w-4 ${n <= item.rating ? 'fill-[#ec520b] text-[#ec520b]' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="text-gray-600 font-montserrat mb-4">{item.text}</p>
                <p className="font-semibold text-gray-900">{item.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
