import { describe, expect, it } from 'vitest';
import config from '../../tailwind.config';

type Scale = Record<string, string>;
const colors = config.theme.extend.colors as unknown as { brand: { navy: Scale; orange: Scale }; ink: Scale; whatsapp: Scale };
const { navy, orange } = colors.brand;
const white = '#ffffff';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Pares texto/fondo que usa el sitio. WCAG AA para texto normal: 4.5.
const PAIRS: [string, string, string][] = [
  ['navy sobre blanco', navy.DEFAULT, white],
  ['ink sobre blanco', colors.ink.DEFAULT, white],
  ['ink muted sobre fondo gris', colors.ink.muted, navy['50']],
  ['ink muted sobre fondo calido', colors.ink.muted, orange['50']],
  ['blanco sobre boton naranja', white, orange['600']],
  ['eyebrow naranja sobre fondo calido', orange['600'], orange['50']],
  ['eyebrow naranja sobre fondo gris', orange['600'], navy['50']],
  ['naranja claro sobre navy', orange['300'], navy.DEFAULT],
  ['blanco sobre WhatsApp', white, colors.whatsapp.DEFAULT],
];

describe('contraste de la paleta', () => {
  it.each(PAIRS)('%s cumple AA', (_name, text, background) => {
    expect(ratio(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
