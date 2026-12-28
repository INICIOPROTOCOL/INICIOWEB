export const waHref = (number: string, message: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

export const telHref = (phone: string) => `tel:+${phone.replace(/\D/g, '')}`;

export const WA_GENERAL = 'Hola, quiero información sobre sus servicios inmobiliarios';

// Solo rutas internas o https (React no bloquea "javascript:" en un href).
export const isSafeLink = (link: string) => /^(\/(?!\/)|https:\/\/)[^\s\\]*$/.test(link);
