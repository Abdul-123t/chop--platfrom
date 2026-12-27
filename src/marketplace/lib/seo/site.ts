export const OFFICIAL_SITE_URL = 'https://chopp.com.ng';
export const OFFICIAL_LOGO_URL = 'https://chopp.com.ng/chop-logo.jpg';

export const DEFAULT_TITLE = 'CHOP | Discover Great Food. All in One Place.';

export const DEFAULT_DESCRIPTION =
  'Find restaurants, bukas, cafés and more across Ijebu Ode and Ijagun. Compare menus and prices, then order through CHOP.';

export const DEFAULT_SOCIAL_DESCRIPTION =
  'Find restaurants, bukas, cafés and more across Ijebu Ode and Ijagun. Compare menus and prices, then order through CHOP.';

export function siteUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path === '/' ? '/' : path}`;
}
