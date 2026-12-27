import { describe, expect, it } from 'vitest';
import { validateContact } from './contactForm';

const valid = { nombre: 'Ana', apellido: 'Paz', celular: '+54 351 1234567', email: 'ana@example.com', tipoInmueble: 'Consulta general', mensaje: 'Hola' };

describe('validateContact', () => {
  it('acepta un formulario completo', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('marca cada campo invalido', () => {
    const errors = validateContact({ nombre: ' ', apellido: '', celular: 'abcdefgh', email: 'a@b', tipoInmueble: '', mensaje: '' });
    expect(Object.keys(errors).sort()).toEqual(['apellido', 'celular', 'email', 'mensaje', 'nombre', 'tipoInmueble']);
  });
});
