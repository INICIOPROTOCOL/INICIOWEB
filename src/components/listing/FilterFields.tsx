import { useEffect, useId, useState } from 'react';
import type { Filters, FilterOptions } from '@/lib/propertyFilters';
import SelectField, { CONTROL_CLASS } from './SelectField';

type Props = { filters: Filters; options: FilterOptions; onChange: (changes: Partial<Filters>) => void };

// El precio se aplica al salir del campo o con Enter, no en cada tecla.
const PriceInput = ({ label, value, onCommit }: { label: string; value: string; onCommit: (v: string) => void }) => {
  const id = useId();
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => draft !== value && onCommit(draft);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-brand-navy">{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className={CONTROL_CLASS}
      />
    </div>
  );
};

const FilterFields = ({ filters, options, onChange }: Props) => (
  <>
    <SelectField label="Operación" placeholder="Todas" value={filters.operacion} options={options.operacion} onChange={(operacion) => onChange({ operacion })} />
    <SelectField label="Tipo" placeholder="Todos" value={filters.tipo} options={options.tipo} onChange={(tipo) => onChange({ tipo })} />
    <SelectField label="Zona" placeholder="Todas" value={filters.ubicacion} options={options.ubicacion} onChange={(ubicacion) => onChange({ ubicacion })} />
    <SelectField
      label="Dormitorios"
      placeholder="Cualquiera"
      value={filters.habitaciones}
      options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} o más` }))}
      onChange={(habitaciones) => onChange({ habitaciones })}
    />
    <PriceInput label="Precio desde" value={filters.min} onCommit={(min) => onChange({ min })} />
    <PriceInput label="Precio hasta" value={filters.max} onCommit={(max) => onChange({ max })} />
  </>
);

export default FilterFields;
