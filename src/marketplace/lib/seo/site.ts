export const OFFICIAL_SITE_URL = 'https://chopp.com.ng';
export const OFFICIAL_LOGO_URL = 'https://chopp.com.ng/chop-logo.jpg';

export const DEFAULT_TITLE = 'CHOP | Discover Food & Order Online';

export const DEFAULT_DESCRIPTION =
  "Discover restaurants, explore menus and order food online with CHOP. We're building a convenient food marketplace connecting customers with food businesses, starting in Ijebu Ode and Ijagun, Ogun State.";

export const DEFAULT_SOCIAL_DESCRIPTION =
  "Discover restaurants, explore menus and order food online with CHOP. We're building a convenient food marketplace connecting customers with food businesses.";

export function siteUrl(path: string): string {
  return `${OFFICIAL_SITE_URL}${path === '/' ? '/' : path}`;
}
