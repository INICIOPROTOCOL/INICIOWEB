import type { SiteContent } from './types';

// Fechas inclusivas, en horario de Argentina.
export function isBannerVisible(banner: SiteContent['banner'], now = new Date()) {
  if (!banner.active || !banner.text) return false;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(now);
  return (!banner.startsAt || banner.startsAt <= today) && (!banner.endsAt || today <= banner.endsAt);
}
