// Anchos habilitados en vercel.json (images.sizes). Las fotos de Tokko miden 800 px.
export const IMAGE_WIDTHS = [400, 640, 800];
const OPTIMIZABLE_HOST = 'static.tokkobroker.com';

const isOptimizable = (src: string) => {
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && url.hostname === OPTIMIZABLE_HOST;
  } catch {
    return false;
  }
};

export function buildSrcSet(src: string): string | undefined {
  if (!isOptimizable(src)) return undefined;
  return IMAGE_WIDTHS.map((width) => `/_vercel/image?url=${encodeURIComponent(src)}&w=${width}&q=75 ${width}w`).join(', ');
}
