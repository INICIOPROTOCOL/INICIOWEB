import { MessageCircle } from 'lucide-react';
import { useSiteContent } from '@/hooks/useSiteContent';
import { waHref, WA_GENERAL } from '@/lib/contact';
import { trackClickWhatsApp } from '@/utils/googleAnalytics';
import { cn } from '@/lib/utils';

type Props = { location: string; message?: string; children?: React.ReactNode; className?: string };

const WhatsAppButton = ({ location, message = WA_GENERAL, children = 'Escribinos por WhatsApp', className }: Props) => {
  const { whatsapp } = useSiteContent('contacto');
  return (
    <a
      href={waHref(whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackClickWhatsApp({ location })}
      className={cn(
        'inline-flex min-h-touch items-center justify-center gap-2 rounded-control bg-whatsapp px-6 py-3 font-semibold text-white transition-colors hover:bg-whatsapp-hover',
        className,
      )}
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      {children}
    </a>
  );
};

export default WhatsAppButton;
