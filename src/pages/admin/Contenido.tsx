import { useCallback, useState } from 'react';
import SectionEditor from '@/components/admin/content/SectionEditor';
import { SECTIONS } from '@/content/sections';
import type { SectionKey } from '@/content/types';

const Contenido = () => {
  const [selected, setSelected] = useState<SectionKey>(SECTIONS[0].key);
  const [dirty, setDirty] = useState(false);
  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);
  const spec = SECTIONS.find((s) => s.key === selected)!;

  const open = (key: SectionKey) => {
    if (key === selected) return;
    if (dirty && !window.confirm('Hay cambios sin publicar. ¿Descartarlos?')) return;
    setSelected(key);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#022550]">Contenido del sitio</h1>
      <nav aria-label="Secciones" className="flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <button key={section.key} type="button" onClick={() => open(section.key)}
            aria-current={section.key === selected}
            className={`min-h-[44px] rounded-lg border px-4 text-sm font-medium ${
              section.key === selected ? 'bg-[#022550] text-white' : 'bg-white text-[#022550]'
            }`}>
            {section.label}
          </button>
        ))}
      </nav>
      <p className="text-gray-600">{spec.description}</p>
      <SectionEditor key={spec.key} spec={spec} onDirtyChange={onDirtyChange} />
    </div>
  );
};

export default Contenido;
