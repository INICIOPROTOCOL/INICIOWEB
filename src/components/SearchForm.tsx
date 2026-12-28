import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { filterOptions, writeFilters } from '@/lib/propertyFilters';
import SelectField from '@/components/listing/SelectField';

/** Buscador de la portada: lleva al listado con los filtros en la URL. */
const SearchForm = () => {
  const navigate = useNavigate();
  const { data } = useProperties();
  const options = filterOptions(data ?? []);
  const [filters, setFilters] = useState({ operacion: '', tipo: '', ubicacion: '' });
  const set = (key: keyof typeof filters) => (value: string) => setFilters((f) => ({ ...f, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = writeFilters(new URLSearchParams(), filters).toString();
    navigate(`/propiedades${query ? `?${query}` : ''}`);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Buscar propiedades"
      className="grid gap-3 rounded-card bg-white p-4 text-left shadow-overlay sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
    >
      <SelectField label="Operación" placeholder="Todas" value={filters.operacion} options={options.operacion} onChange={set('operacion')} />
      <SelectField label="Tipo de propiedad" placeholder="Todos" value={filters.tipo} options={options.tipo} onChange={set('tipo')} />
      <SelectField label="Zona" placeholder="Todas las zonas" value={filters.ubicacion} options={options.ubicacion} onChange={set('ubicacion')} />
      <button
        type="submit"
        className="flex h-12 items-center justify-center gap-2 rounded-control bg-brand-orange-600 px-8 font-semibold text-white transition-colors hover:bg-brand-orange-700"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
        Buscar
      </button>
    </form>
  );
};

export default SearchForm;
