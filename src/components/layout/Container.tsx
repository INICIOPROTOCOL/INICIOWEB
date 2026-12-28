import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const WIDTHS = { default: 'max-w-7xl', narrow: 'max-w-3xl', medium: 'max-w-5xl' };

type Props = HTMLAttributes<HTMLDivElement> & { width?: keyof typeof WIDTHS };

const Container = ({ width = 'default', className, ...props }: Props) => (
  <div className={cn('mx-auto w-full px-gutter', WIDTHS[width], className)} {...props} />
);

export default Container;
