import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { Field, SectionSpec } from '@/content/sections';
import { uploadSiteImage } from '@/lib/uploadImage';

import { emptyItem, type Errors, type Values } from '@/content/draft';

const inputClass =
  'w-full min-h-[44px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-[#ec520b]';
const buttonClass =
  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium disabled:opacity-40';

type FieldInputProps = {
  field: Field;
  id: string;
  value: unknown;
  error?: string;
  section: string;
  onChange: (value: unknown) => void;
  onBusy: (busy: boolean) => void;
};

const FieldInput = ({ field, id, value, error, section, onChange, onBusy }: FieldInputProps) => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const text = value === null || value === undefined ? '' : String(value);
  const message = uploadError || error;

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    onBusy(true);
    setUploadError('');
    try {
      onChange(await uploadSiteImage(file, section));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'No se pudo subir la imagen.');
    } finally {
      setUploading(false);
      onBusy(false);
    }
  };

  let input;
  if (field.kind === 'boolean') {
    input = (
      <input id={id} type="checkbox" className="h-7 w-7 accent-[#ec520b]" checked={value === true}
        onChange={(e) => onChange(e.target.checked)} />
    );
  } else if (field.kind === 'image') {
    input = (
      <div className="space-y-2">
        {text ? (
          <img src={text} alt="" className="h-32 rounded-lg border object-cover" />
        ) : (
          <p className="text-sm text-gray-500">Se usa la imagen original del sitio.</p>
        )}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className={inputClass}
          disabled={uploading}
          onChange={(e) => {
            void upload(e.target.files?.[0]);
            e.target.value = '';
          }} />
        {uploading && <p className="text-sm text-gray-500">Subiendo imagen…</p>}
        {text && (
          <button type="button" className={buttonClass} onClick={() => onChange('')}>
            Volver a la imagen original
          </button>
        )}
      </div>
    );
  } else if (field.kind === 'textarea') {
    input = (
      <textarea id={id} rows={3} className={inputClass} maxLength={field.max} value={text}
        onChange={(e) => onChange(e.target.value)} />
    );
  } else if (field.kind === 'select') {
    input = (
      <select id={id} className={inputClass} value={text}
        onChange={(e) => onChange(field.name === 'rating' ? Number(e.target.value) : e.target.value)}>
        {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else {
    input = (
      <input id={id} className={inputClass} maxLength={field.max} value={text}
        type={field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : 'text'}
        step={field.kind === 'number' ? 'any' : undefined}
        onChange={(e) =>
          onChange(field.kind === 'number'
            ? (e.target.value === '' ? null : Number(e.target.value))
            : e.target.value)
        } />
    );
  }

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold text-[#022550]">{field.label}</label>
      {input}
      <div className="flex justify-between gap-2 text-xs text-gray-500">
        <span>{field.help}</span>
        {field.max && field.kind !== 'number' && <span>{text.length}/{field.max}</span>}
      </div>
      {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
    </div>
  );
};

type ContentFormProps = {
  spec: SectionSpec;
  value: Values;
  errors: Errors;
  onChange: (value: Values) => void;
  onBusy?: (busy: boolean) => void;
};

const ContentForm = ({ spec, value, errors, onChange, onBusy = () => {} }: ContentFormProps) => {
  // Clave estable por elemento para que al reordenar no se mezclen los campos.
  const [ids] = useState(() => new WeakMap<object, number>());
  const [counter] = useState({ next: 0 });
  const idOf = (item: object) => {
    if (!ids.has(item)) ids.set(item, counter.next++);
    return ids.get(item)!;
  };

  if (spec.fields) {
    return (
      <div className="space-y-4">
        {spec.fields.map((field) => (
          <FieldInput key={field.name} field={field} id={field.name} section={spec.key} onBusy={onBusy}
            value={value[field.name]} error={errors[field.name]}
            onChange={(next) => onChange({ ...value, [field.name]: next })} />
        ))}
      </div>
    );
  }

  const list = spec.list!;
  const items = value.items as Values[];
  const setItems = (next: Values[]) => onChange({ ...value, items: next });
  const move = (index: number, delta: number) => {
    const next = [...items];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    setItems(next);
  };
  const update = (index: number, name: string, fieldValue: unknown) => {
    const item = { ...items[index], [name]: fieldValue };
    ids.set(item, idOf(items[index]));
    setItems(items.map((current, i) => (i === index ? item : current)));
  };

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <fieldset key={idOf(item)} className="rounded-xl border bg-white p-3 space-y-3">
          <legend className="px-1 text-sm font-bold">{list.itemLabel} {index + 1}</legend>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonClass} disabled={index === 0} onClick={() => move(index, -1)}
              aria-label={`Subir ${list.itemLabel} ${index + 1}`}>
              <ArrowUp className="h-4 w-4" />
            </button>
            <button type="button" className={buttonClass} disabled={index === items.length - 1}
              onClick={() => move(index, 1)} aria-label={`Bajar ${list.itemLabel} ${index + 1}`}>
              <ArrowDown className="h-4 w-4" />
            </button>
            <button type="button" className={`${buttonClass} text-red-600`}
              onClick={() => setItems(items.filter((_, i) => i !== index))}
              aria-label={`Quitar ${list.itemLabel} ${index + 1}`}>
              <Trash2 className="h-4 w-4" /> Quitar
            </button>
          </div>
          {list.fields.map((field) => (
            <FieldInput key={field.name} field={field} id={`items.${index}.${field.name}`} section={spec.key}
              onBusy={onBusy} value={item[field.name]} error={errors[`items.${index}.${field.name}`]}
              onChange={(next) => update(index, field.name, next)} />
          ))}
        </fieldset>
      ))}
      {errors.items && <p role="alert" className="text-sm text-red-600">{errors.items}</p>}
      <button type="button" className={buttonClass} disabled={items.length >= list.max}
        onClick={() => setItems([...items, emptyItem(list.fields)])}>
        <Plus className="h-4 w-4" /> Agregar {list.itemLabel.toLowerCase()}
      </button>
    </div>
  );
};

export default ContentForm;
