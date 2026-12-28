import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteContent } from '@/hooks/useSiteContent';

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

// Titulo y descripcion por defecto. La ficha de propiedad maneja los suyos.
const SeoDefaults = () => {
  const { title, description, ogImage } = useSiteContent('seo');
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/propiedad/')) return;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', ogImage || '/home_screen.png');
  }, [title, description, ogImage, pathname]);

  return null;
};

export default SeoDefaults;
