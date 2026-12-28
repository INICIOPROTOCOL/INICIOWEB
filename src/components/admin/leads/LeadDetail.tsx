import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { AdminLead, PipelineStatus, sourceLabel } from '@/lib/adminApi';
import { formatDateTime } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import ContactActions from './ContactActions';
import StatusSelect from './StatusSelect';

const Row: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) =>
  value ? (
    <div className="flex justify-between gap-3 py-0.5">
      <dt className="shrink-0 text-gray-500">{label}</dt>
      <dd className="min-w-0 break-all text-right text-gray-800">{value}</dd>
    </div>
  ) : null;

const LeadDetail: React.FC<{
  lead: AdminLead;
  notesAvailable: boolean;
  savingNote: boolean;
  onStatusChange: (status: PipelineStatus) => void;
  onSaveNote: (note: string) => void;
  onDelete: () => void;
}> = ({ lead, notesAvailable, savingNote, onStatusChange, onSaveNote, onDelete }) => {
  const [note, setNote] = useState(lead.note ?? '');
  const canNote = lead.kind === 'whatsapp' || notesAvailable;

  return (
    <div className="mt-4 space-y-5 text-sm">
      <div className="flex gap-2">
        <ContactActions lead={lead} />
        <StatusSelect value={lead.status} label="Estado del lead" onChange={onStatusChange} />
      </div>

      {lead.kind === 'whatsapp' && (
        <p className="rounded-lg bg-green-50 p-3 text-green-800">
          Alguien tocó un botón de WhatsApp del sitio. No tenemos sus datos: la conversación, si
          la envió, está en tu WhatsApp.
        </p>
      )}

      <dl>
        <Row label="Fecha" value={formatDateTime(lead.created_at)} />
        <Row label="Email" value={lead.email} />
        <Row label="Teléfono" value={lead.phone} />
        <Row
          label="Propiedad"
          value={lead.property?.slug
            ? <Link to={`/propiedad/${lead.property.slug}`} target="_blank" className="underline">{lead.property.title}</Link>
            : lead.property?.title}
        />
        <Row label="Origen" value={sourceLabel(lead.source)} />
        <Row label="Medio" value={lead.utm.medium} />
        <Row label="Campaña" value={lead.utm.campaign} />
        <Row label="Contenido" value={lead.utm.content} />
        <Row label="Página" value={lead.page} />
        <Row label="Entró por" value={lead.attribution?.landing_page} />
        <Row label="Referrer" value={lead.attribution?.referrer} />
        <Row label="Anuncio de Meta" value={lead.attribution?.has_fbclid ? 'Sí' : null} />
        <Row label="Anuncio de Google" value={lead.attribution?.has_gclid ? 'Sí' : null} />
      </dl>

      {lead.message && (
        <div>
          <h4 className="mb-1 text-xs font-semibold uppercase text-gray-400">Mensaje</h4>
          <p className="whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-gray-700">{lead.message}</p>
        </div>
      )}

      <div>
        <label htmlFor="lead-note" className="mb-1 block text-xs font-semibold uppercase text-gray-400">
          Nota interna
        </label>
        <Textarea id="lead-note" value={note} maxLength={2000} disabled={!canNote}
          onChange={(e) => setNote(e.target.value)} />
        {!canNote && <p className="mt-1 text-xs text-amber-700">Las notas todavía no están habilitadas.</p>}
        <Button onClick={() => onSaveNote(note)} className="mt-2 h-11 w-full"
          disabled={!canNote || savingNote || note.trim() === (lead.note ?? '')}>
          {savingNote ? 'Guardando...' : 'Guardar nota'}
        </Button>
      </div>

      {lead.kind === 'form' && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="h-11 w-full border-red-200 text-red-600">
              <Trash2 className="mr-2 h-4 w-4" /> Eliminar lead
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar este lead?</AlertDialogTitle>
              <AlertDialogDescription>
                No se puede deshacer. Se borran el contacto y su información de origen.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-11">Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="h-11 bg-red-600 hover:bg-red-700">
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
};

export default LeadDetail;
