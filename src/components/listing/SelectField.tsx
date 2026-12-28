import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  label: string;
  value: string;
  options: { value: string; label: string; count?: number }[];
  onChange: (value: string) => void;
  placeholder?: string;
  hideLabel?: boolean;
  className?: string;
};

export const CONTROL_CLASS =
  'h-12 w-full rounded-control border border-slate-300 bg-white px-3 text-base text-ink focus:border-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-orange';

// <select> nativo: en el celular abre el selector del sistema y no suma peso.
const SelectField = ({ label, value, options, onChange, placeholder, hideLabel, className }: Props) => {
  const id = useId();
  // Un valor de la URL que ya no existe se muestra igual, para poder quitarlo.
  const missing = value && !options.some((o) => o.value === value);
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1.5 block text-sm font-semibold text-brand-navy'}>
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(CONTROL_CLASS, 'appearance-none truncate pr-9')}>
          {placeholder && <option value="">{placeholder}</option>}
          {missing && <option value={value}>Sin resultados</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.count ? `${o.label} (${o.count})` : o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      </div>
    </div>
  );
};

export default SelectField;
