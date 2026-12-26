import React from 'react';
import { PIPELINE_STATUSES, PipelineStatus, STATUS_LABELS } from '@/lib/adminApi';

// <select> nativo: en teléfono y tablet abre el selector del sistema.
const StatusSelect: React.FC<{
  value: PipelineStatus;
  label: string;
  onChange: (status: PipelineStatus) => void;
}> = ({ value, label, onChange }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value as PipelineStatus)}
    className="h-11 min-w-[9rem] flex-1 rounded-md border border-gray-300 bg-white px-2 text-sm"
  >
    {PIPELINE_STATUSES.map((status) => (
      <option key={status} value={status}>{STATUS_LABELS[status]}</option>
    ))}
  </select>
);

export default StatusSelect;
