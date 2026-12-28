import { describe, expect, it } from 'vitest';
import { buildSrcSet, IMAGE_WIDTHS } from './imageSources';
import vercel from '../../vercel.json';

describe('buildSrcSet', () => {
  it('genera un candidato por ancho para las fotos de Tokko', () => {
    const srcSet = buildSrcSet('https://static.tokkobroker.com/pictures/a.jpg');
    expect(srcSet?.split(', ')).toHaveLength(IMAGE_WIDTHS.length);
    expect(srcSet).toContain('url=https%3A%2F%2Fstatic.tokkobroker.com%2Fpictures%2Fa.jpg&w=400&q=75 400w');
  });

  it('deja sin srcset lo que el optimizador no acepta', () => {
    expect(buildSrcSet('/assets/placeholder.svg')).toBeUndefined();
    expect(buildSrcSet('https://example.com/a.jpg')).toBeUndefined();
  });

  it('coincide con la configuración de Vercel', () => {
    expect(vercel.images.sizes).toEqual(IMAGE_WIDTHS);
  });
});
