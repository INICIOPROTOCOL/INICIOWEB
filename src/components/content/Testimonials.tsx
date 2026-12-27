import { Star } from 'lucide-react';
import Section from '@/components/layout/Section';
import Heading from '@/components/layout/Heading';
import { useSiteContent } from '@/hooks/useSiteContent';

const Testimonials = () => {
  const { items } = useSiteContent('home.testimonios');
  const titles = useSiteContent('home.titulos');
  if (items.length === 0) return null;

  return (
    <Section tone="muted">
      <Heading title={titles.testimonios} />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item, index) => (
          <figure key={index} className="min-w-0 rounded-card bg-white p-6 shadow-card break-words [overflow-wrap:anywhere]">
            <div className="mb-3 flex gap-1" aria-label={`${item.rating} de 5 estrellas`} role="img">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-4 w-4 ${n <= item.rating ? 'fill-brand-orange text-brand-orange' : 'text-slate-300'}`}
                />
              ))}
            </div>
            <blockquote className="text-ink-muted">{item.text}</blockquote>
            <figcaption className="mt-4 font-semibold text-brand-navy">{item.name}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
};

export default Testimonials;
