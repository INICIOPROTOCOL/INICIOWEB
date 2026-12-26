import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONTENT } from '@/content/defaults';
import { SECTIONS } from '@/content/sections';
import { validateDraft } from '@/content/draft';
import ContentForm from './ContentForm';

const upload = vi.hoisted(() => vi.fn());
vi.mock('@/lib/uploadImage', () => ({ uploadSiteImage: upload }));

const spec = (key: string) => SECTIONS.find((s) => s.key === key)!;
type Values = Record<string, unknown>;

const onValue = vi.fn();
const Harness = ({ section, initial }: { section: string; initial: Values }) => {
  const [value, setValue] = useState(initial);
  return (
    <ContentForm spec={spec(section)} value={value} errors={{}}
      onChange={(next) => { setValue(next); onValue(next); }} />
  );
};

const titles = () => (screen.getAllByLabelText('Nombre') as HTMLInputElement[]).map((i) => i.value);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('ContentForm', () => {
  it('los textos por defecto pasan la validacion de todas las secciones', () => {
    for (const section of SECTIONS) {
      expect(validateDraft(section, DEFAULT_CONTENT[section.key] as Values)).toEqual({});
    }
  });

  it('marca obligatorios vacios y textos largos', () => {
    expect(validateDraft(spec('home.destacados'), { title: ' ', subtitle: 'x'.repeat(181) })).toEqual({
      title: 'No puede quedar vacío.',
      subtitle: 'Máximo 180 caracteres.',
    });
    expect(validateDraft(spec('home.faq'), { items: [{ q: 'a', a: '' }] })).toEqual({
      'items.0.a': 'No puede quedar vacío.',
    });
  });

  it('agrega, reordena y quita elementos de una lista', () => {
    render(<Harness section="home.servicios" initial={DEFAULT_CONTENT['home.servicios']} />);
    fireEvent.click(screen.getByLabelText('Bajar Servicio 1'));
    expect(titles().slice(0, 2)).toEqual(['Alquileres', 'Ventas']);
    fireEvent.click(screen.getByLabelText('Quitar Servicio 1'));
    expect(titles()).toHaveLength(5);
    fireEvent.click(screen.getByText('Agregar servicio'));
    expect(titles()).toHaveLength(6);
    expect(titles()[5]).toBe('');
  });

  it('sube la imagen y permite volver a la original', async () => {
    upload.mockResolvedValue('https://x.supabase.co/a.jpg');
    render(<Harness section="home.hero" initial={DEFAULT_CONTENT['home.hero']} />);
    const file = new File(['a'], 'a.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText('Foto de fondo'), { target: { files: [file] } });
    await waitFor(() => expect(onValue).toHaveBeenLastCalledWith(expect.objectContaining({ image: 'https://x.supabase.co/a.jpg' })));
    expect(upload).toHaveBeenCalledWith(file, 'home.hero');
    fireEvent.click(screen.getByText('Volver a la imagen original'));
    expect(onValue).toHaveBeenLastCalledWith(expect.objectContaining({ image: '' }));
  });
});
