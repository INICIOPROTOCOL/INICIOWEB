import { describe, expect, it } from 'vitest';
import { DEFAULT_CONTENT } from './defaults';
import { SECTIONS } from './sections';

describe('editor de contenido', () => {
  it('tiene un formulario para cada seccion publicada', () => {
    expect(SECTIONS.map((s) => s.key).sort()).toEqual(Object.keys(DEFAULT_CONTENT).sort());
  });
});
