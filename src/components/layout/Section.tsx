import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import Container from './Container';

const TONES = {
  white: 'bg-white text-ink',
  muted: 'bg-brand-navy-50 text-ink',
  tint: 'bg-brand-orange-50 text-ink',
  navy: 'bg-brand-navy text-white',
};

type Props = HTMLAttributes<HTMLElement> & {
  tone?: keyof typeof TONES;
  width?: React.ComponentProps<typeof Container>['width'];
};

const Section = ({ tone = 'white', width, className, children, ...props }: Props) => (
  <section className={cn('py-section scroll-mt-header', TONES[tone], className)} {...props}>
    <Container width={width}>{children}</Container>
  </section>
);

export default Section;
