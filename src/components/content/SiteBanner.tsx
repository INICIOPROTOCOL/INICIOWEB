import { Link } from 'react-router-dom';
import { useSiteContent } from '@/hooks/useSiteContent';
import { isSafeLink } from '@/lib/contact';
import { isBannerVisible } from '@/content/banner';

// `preview` muestra el borrador aunque este apagado o fuera de fecha.
const SiteBanner = ({ preview = false }: { preview?: boolean }) => {
  const banner = useSiteContent('banner');
  if (preview ? !banner.text : !isBannerVisible(banner)) return null;

  const className =
    'block w-full bg-brand-orange-600 text-white text-center text-sm font-semibold px-4 py-3 break-words [overflow-wrap:anywhere]';
  if (!banner.link || !isSafeLink(banner.link)) return <div className={className}>{banner.text}</div>;
  return banner.link.startsWith('/') ? (
    <Link to={banner.link} className={`${className} underline`}>{banner.text}</Link>
  ) : (
    <a href={banner.link} target="_blank" rel="noopener noreferrer" className={`${className} underline`}>
      {banner.text}
    </a>
  );
};

export default SiteBanner;
