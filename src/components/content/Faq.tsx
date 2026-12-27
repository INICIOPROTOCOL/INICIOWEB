import { ChevronDown } from 'lucide-react';
import Section from '@/components/layout/Section';
import Heading from '@/components/layout/Heading';
import { useSiteContent } from '@/hooks/useSiteContent';

const Faq = () => {
  const { items } = useSiteContent('home.faq');
  const titles = useSiteContent('home.titulos');
  if (items.length === 0) return null;

  return (
    <Section width="narrow">
      <Heading title={titles.faq} />
      <div className="space-y-3">
        {items.map((item, index) => (
          <details key={index} className="group rounded-card border border-slate-200 bg-white break-words [overflow-wrap:anywhere]">
            <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold text-brand-navy [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="whitespace-pre-line px-4 pb-4 text-ink-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
};

export default Faq;
