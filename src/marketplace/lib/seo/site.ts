export const OFFICIAL_SITE_URL = 'https://chopp.com.ng';
export const OFFICIAL_LOGO_URL = 'https://chopp.com.ng/chop-logo.jpg';

export const DEFAULT_TITLE = 'CHOP | Discover Food & Order Online';

export const DEFAULT_DESCRIPTION =
  'CHOP is a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State, Nigeria. Connect with local restaurants, bukas, cafés and independent food vendors to explore menus and order where participating vendors are available.';

export const DEFAULT_SOCIAL_DESCRIPTION =
  'CHOP is a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State, Nigeria. It connects customers with local restaurants, bukas, cafés and independent food vendors.';

export function siteUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path === '/' ? '/' : path}`;
}
