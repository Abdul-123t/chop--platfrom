export const OFFICIAL_SITE_URL = 'https://chopp.com.ng';
export const OFFICIAL_LOGO_URL = 'https://chopp.com.ng/chop-logo.jpg';

export const DEFAULT_TITLE = 'CHOP | Discover and Order Food in Ijebu Ode & Ijagun';

export const DEFAULT_DESCRIPTION =
  'Discover local food businesses in Ijebu Ode and Ijagun with CHOP. Explore food, browse menus and order for yourself or someone within our service areas.';

export function siteUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path === '/' ? '/' : path}`;
}
