import React from 'react';
import { AdminLead, PipelineStatus, sourceLabel } from '@/lib/adminApi';
import { formatDateTime } from '@/lib/format';
import { Button } from '@/components/ui/button';
import ContactActions from './ContactActions';
import StatusSelect from './StatusSelect';

const LeadCard: React.FC<{
  lead: AdminLead;
  onOpen: () => void;
  onStatusChange: (status: PipelineStatus) => void;
}> = ({ lead, onOpen, onStatusChange }) => {
  const title = lead.name || sourceLabel(lead.source);
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="block truncate font-semibold text-[#022550]">{title}</span>
        <span className="block truncate text-sm text-gray-600">
          {lead.property?.title || 'Consulta general'}
        </span>
        {lead.message && <span className="mt-1 line-clamp-2 text-sm text-gray-500">{lead.message}</span>}
        <span className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
          <span className={`rounded-full px-2 py-0.5 ${lead.kind === 'whatsapp' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
            {lead.source}
          </span>
          {formatDateTime(lead.created_at)}
        </span>
      </button>
      <div className="mt-3 flex flex-wrap gap-2">
        <ContactActions lead={lead} />
        <StatusSelect value={lead.status} label={`Estado de ${title}`} onChange={onStatusChange} />
        <Button variant="outline" onClick={onOpen} className="h-11">Ver</Button>
      </div>
    </article>
  );
};

export default LeadCard;
