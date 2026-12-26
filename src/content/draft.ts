import type { Field, SectionSpec } from './sections';

export type Values = Record<string, unknown>;
export type Errors = Record<string, string>;

export const emptyItem = (fields: Field[]): Values =>
  Object.fromEntries(fields.map((f) => [f.name, f.name === 'rating' ? 5 : f.options?.[0].value ?? '']));

// Mismos avisos que el backend, antes de enviar.
export function validateDraft(spec: SectionSpec, draft: Values): Errors {
  const errors: Errors = {};
  const check = (fields: Field[], values: Values, prefix: string) => {
    for (const field of fields) {
      const value = values[field.name];
      if (field.required && !String(value ?? '').trim()) errors[prefix + field.name] = 'No puede quedar vacío.';
      else if (field.max && typeof value === 'string' && value.length > field.max) {
        errors[prefix + field.name] = `Máximo ${field.max} caracteres.`;
      }
    }
  };
  if (spec.fields) check(spec.fields, draft, '');
  if (spec.list) {
    (draft.items as Values[]).forEach((item, i) => check(spec.list!.fields, item, `items.${i}.`));
  }
  return errors;
}
