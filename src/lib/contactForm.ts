export type ContactValues = {
  nombre: string;
  apellido: string;
  celular: string;
  email: string;
  tipoInmueble: string;
  mensaje: string;
};

export function validateContact(values: ContactValues) {
  const errors: Partial<Record<keyof ContactValues, string>> = {};
  if (!values.nombre.trim()) errors.nombre = 'Ingresá tu nombre.';
  if (!values.apellido.trim()) errors.apellido = 'Ingresá tu apellido.';
  if (values.celular.replace(/\D/g, '').length < 8) errors.celular = 'Ingresá un teléfono de al menos 8 números.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Ingresá un email válido.';
  if (!values.tipoInmueble) errors.tipoInmueble = 'Elegí el tipo de consulta.';
  if (!values.mensaje.trim()) errors.mensaje = 'Contanos en qué te ayudamos.';
  return errors;
}
