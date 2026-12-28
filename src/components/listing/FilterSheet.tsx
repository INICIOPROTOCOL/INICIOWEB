import FilterFields from './FilterFields';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import type { Filters, FilterOptions } from '@/lib/propertyFilters';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: Filters;
  options: FilterOptions;
  onChange: (changes: Partial<Filters>) => void;
  onClear: () => void;
  resultsLabel: string;
};

/** Filtros del celular: panel que sube desde abajo. */
const FilterSheet = ({ open, onOpenChange, filters, options, onChange, onClear, resultsLabel }: Props) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="flex max-h-[88dvh] flex-col gap-0 rounded-t-card bg-white p-0 font-site">
      <div className="border-b border-slate-200 p-4">
        <SheetTitle className="font-poppins text-h3 text-brand-navy">Filtrar propiedades</SheetTitle>
        <SheetDescription className="sr-only">Los resultados se actualizan al elegir cada filtro.</SheetDescription>
      </div>
      <div className="grid grid-cols-2 gap-3 overflow-y-auto p-4 [&>*:nth-child(-n+3)]:col-span-2">
        <FilterFields filters={filters} options={options} onChange={onChange} />
      </div>
      <div className="flex gap-3 border-t border-slate-200 p-4">
        <button type="button" onClick={onClear} className="h-12 px-4 font-semibold text-brand-navy underline">Limpiar</button>
        <button type="button" onClick={() => onOpenChange(false)} className="h-12 flex-1 rounded-control bg-brand-orange-600 font-semibold text-white">
          Ver {resultsLabel}
        </button>
      </div>
    </SheetContent>
  </Sheet>
);

export default FilterSheet;
