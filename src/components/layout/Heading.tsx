import { cn } from '@/lib/utils';

type Props = {
  title: React.ReactNode;
  eyebrow?: string;
  subtitle?: string;
  as?: 'h1' | 'h2';
  align?: 'left' | 'center';
  inverted?: boolean;
  id?: string;
  className?: string;
};

const Heading = ({ title, eyebrow, subtitle, as: Tag = 'h2', align = 'center', inverted, id, className }: Props) => (
  <div className={cn('mb-8 max-w-2xl sm:mb-12', align === 'center' && 'mx-auto text-center', className)}>
    {eyebrow && (
      <p className={cn('mb-3 text-eyebrow font-bold uppercase', inverted ? 'text-brand-orange-300' : 'text-brand-orange-600')}>
        {eyebrow}
      </p>
    )}
    <Tag
      id={id}
      className={cn('font-poppins font-bold break-words', Tag === 'h1' ? 'text-h1' : 'text-h2', inverted ? 'text-white' : 'text-brand-navy')}
    >
      {title}
    </Tag>
    {subtitle && <p className={cn('mt-3 text-lead break-words', inverted ? 'text-white/85' : 'text-ink-muted')}>{subtitle}</p>}
  </div>
);

export default Heading;
