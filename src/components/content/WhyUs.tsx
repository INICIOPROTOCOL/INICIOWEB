import Section from '@/components/layout/Section';
import { useSiteContent } from '@/hooks/useSiteContent';
import AboutIntro from './AboutIntro';

const WhyUs = () => {
  const { items } = useSiteContent('home.porque');
  return (
    <Section tone="tint">
      <AboutIntro />
      <ol className="grid gap-4 md:grid-cols-3">
        {items.map((item, index) => (
          <li key={index} className="rounded-card bg-white p-6 shadow-card">
            <span aria-hidden="true" className="font-poppins text-h2 font-bold text-brand-orange-600">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-2 font-poppins text-h3 font-semibold text-brand-navy">{item.title}</h3>
            <p className="mt-2 text-ink-muted">{item.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
};

export default WhyUs;
