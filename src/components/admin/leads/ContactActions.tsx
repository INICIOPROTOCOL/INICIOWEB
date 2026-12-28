import React from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { AdminLead } from '@/lib/adminApi';
import { buildWhatsappLink } from '@/lib/leadUtils';

const base = 'flex h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium';

// Sin teléfono interpretable se ofrece el email; un clic de WhatsApp no tiene datos.
const ContactActions: React.FC<{ lead: AdminLead }> = ({ lead }) => {
  const whatsapp = buildWhatsappLink(lead);
  if (whatsapp) {
    return (
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${base} bg-[#25D366] text-white`}>
        <MessageCircle className="h-4 w-4" /> WhatsApp
      </a>
    );
  }
  if (lead.email) {
    return (
      <a href={`mailto:${lead.email}`} className={`${base} border border-gray-300 text-[#022550]`}>
        <Mail className="h-4 w-4" /> Email
      </a>
    );
  }
  return null;
};

export default ContactActions;
