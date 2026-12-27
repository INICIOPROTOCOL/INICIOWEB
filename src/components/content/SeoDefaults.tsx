import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteContent } from '@/hooks/useSiteContent';
import { pageMeta } from '@/content/pageMeta';

function setTag(selector: string, create: () => HTMLElement, attribute: string, value: string) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = create();
    document.head.appendChild(tag);
  }
  tag.setAttribute(attribute, value);
}

const setMeta = (key: 'name' | 'property', name: string, content: string) =>
  setTag(`meta[${key}="${name}"]`, () => {
    const meta = document.createElement('meta');
    meta.setAttribute(key, name);
    return meta;
  }, 'content', content);

// Titulo, descripcion y canonical por pagina. La ficha de propiedad maneja los suyos.
const SeoDefaults = () => {
  const seo = useSiteContent('seo');
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/propiedad/')) return;
    const { title, description, indexable } = pageMeta(pathname, seo);
    const url = `${window.location.origin}${pathname}`;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', seo.ogImage || '/home_screen.png');
    setMeta('name', 'robots', indexable ? 'index, follow' : 'noindex');
    setTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url);
  }, [seo, pathname]);

  return null;
};

export default SeoDefaults;
