import { useState, ImgHTMLAttributes } from 'react';
import { buildSrcSet } from '@/lib/imageSources';

type ResponsiveImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  sizes: string;
  width: number;
  height: number;
};

// El optimizador de Vercel solo existe en el deploy: en local, o si falla (cuota), se usa la original.
const ResponsiveImage = ({ src, sizes, onError, alt, ...props }: ResponsiveImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const enabled = import.meta.env.PROD && window.location.hostname !== 'localhost' && failedSrc !== src;
  const srcSet = enabled ? buildSrcSet(src) : undefined;

  return (
    <img
      // key: al caer al original se recrea el nodo y no queda el srcset roto
      key={srcSet ? 'optimized' : 'original'}
      {...props}
      alt={alt}
      sizes={srcSet ? sizes : undefined}
      srcSet={srcSet}
      src={src}
      onError={(event) => (srcSet ? setFailedSrc(src) : onError?.(event))}
    />
  );
};

export default ResponsiveImage;
