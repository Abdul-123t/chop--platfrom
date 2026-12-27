export const OFFICIAL_SITE_URL = 'https://chopp.com.ng';
export const OFFICIAL_LOGO_URL = 'https://chopp.com.ng/chop-logo.jpg';

export const DEFAULT_TITLE = 'CHOP | Food Discovery & Ordering Platform';

export const DEFAULT_DESCRIPTION =
  'Discover CHOP, a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State. Explore participating restaurants, browse menus and discover how food businesses can join.';

export const DEFAULT_SOCIAL_DESCRIPTION =
  'Discover CHOP, a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State. Explore participating restaurants, browse menus and discover how food businesses can join.';

export function siteUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path === '/' ? '/' : path}`;
}
