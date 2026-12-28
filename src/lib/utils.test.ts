import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('conserva el tamano tipografico propio junto a un color', () => {
    expect(cn('text-h2', 'text-brand-navy')).toBe('text-h2 text-brand-navy');
    expect(cn('text-sm', 'text-h1')).toBe('text-h1');
  });
});
