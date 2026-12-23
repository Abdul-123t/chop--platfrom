export type AppView =
  | 'marketplace'
  | 'ijebu-ode'
  | 'ijagun'
  | 'for-vendors'
  | 'waitlist'
  | 'account'
  | 'order'
  | 'reset-password'
  | 'verify-email'
  | 'oauth'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'not-found';

export type AccountTab = 'orders' | 'saved' | 'addresses' | 'settings' | 'help';

export const ACCOUNT_TABS: AccountTab[] = ['orders', 'saved', 'addresses', 'settings', 'help'];

export const VENDOR_PORTAL_PATH = '/vendor';

export const WAITLIST_VIEW_PATH = '/join';

export interface ParsedRoute {
  view: AppView;
  canonicalPath: string;
  initialModal?: 'cart' | 'categories' | 'kitchens';
  storeSlug?: string;
  orderId?: string;
  accountTab?: AccountTab;
  redirect?: string;
}

const MARKETPLACE_PATHS: Record<string, ParsedRoute> = {
  '/': { view: 'marketplace', canonicalPath: '/' },
  '/discover': { view: 'marketplace', canonicalPath: '/' },
  '/search': { view: 'marketplace', canonicalPath: '/' },
  '/categories': { view: 'marketplace', canonicalPath: '/categories', initialModal: 'categories' },
  '/cart': { view: 'marketplace', canonicalPath: '/cart', initialModal: 'cart' },
  '/vendors': { view: 'marketplace', canonicalPath: '/vendors', initialModal: 'kitchens' },
  '/kitchens': { view: 'marketplace', canonicalPath: '/vendors', initialModal: 'kitchens' },
  '/for-vendors': { view: 'for-vendors', canonicalPath: '/for-vendors' },
  '/join': { view: 'waitlist', canonicalPath: WAITLIST_VIEW_PATH },
  '/account/reset': { view: 'reset-password', canonicalPath: '/account/reset' },
  '/account/verify': { view: 'verify-email', canonicalPath: '/account/verify' },
  '/account/oauth': { view: 'oauth', canonicalPath: '/account/oauth' },
  '/ijebu-ode': { view: 'ijebu-ode', canonicalPath: '/ijebu-ode' },
  '/food-ordering-ijebu-ode': { view: 'ijebu-ode', canonicalPath: '/ijebu-ode' },
  '/ijagun': { view: 'ijagun', canonicalPath: '/ijagun' },
  '/food-ordering-ijagun': { view: 'ijagun', canonicalPath: '/ijagun' },
  '/about': { view: 'about', canonicalPath: '/about' },
  '/about-chop': { view: 'about', canonicalPath: '/about' },
  '/privacy': { view: 'privacy', canonicalPath: '/privacy' },
  '/terms': { view: 'terms', canonicalPath: '/terms' },
};

const ACCOUNT_ALIASES: Record<string, AccountTab> = {
  '/orders': 'orders',
  '/account': 'orders',
  '/profile': 'settings',
  '/saved': 'saved',
};

const PORTAL_ALIASES = new Set(['/vendor-workspace', '/vendor-portal']);

export function normalizePathname(pathname: string): string {
  const clean = (pathname || '/').trim().replace(/\/+$/, '');
  return clean === '' ? '/' : clean.toLowerCase();
}

function accountTabFrom(value: string | null | undefined): AccountTab | undefined {
  return ACCOUNT_TABS.find((tab) => tab === value);
}

export function parseAppRoute(pathname: string, search = ''): ParsedRoute {
  const normalized = normalizePathname(pathname);
  const known = MARKETPLACE_PATHS[normalized];
  if (known) return known;

  const aliasTab = ACCOUNT_ALIASES[normalized];
  if (aliasTab) {
    const tab = accountTabFrom(new URLSearchParams(search).get('tab')) ?? aliasTab;
    return { view: 'account', canonicalPath: '/account', accountTab: tab };
  }

  const accountTab = normalized.match(/^\/account\/([a-z]+)$/);
  if (accountTab && accountTabFrom(accountTab[1])) {
    return { view: 'account', canonicalPath: `/account/${accountTab[1]}`, accountTab: accountTabFrom(accountTab[1]) };
  }

  const store = pathname.match(/^\/(?:v|store)\/([^/]+)\/?$/);
  if (store?.[1]) {
    const slug = decodeURIComponent(store[1]).toLowerCase();
    return { view: 'marketplace', canonicalPath: `/v/${slug}`, storeSlug: slug };
  }

  const order = pathname.match(/^\/order\/([^/]+)\/?$/);
  if (order?.[1]) {
    const orderId = decodeURIComponent(order[1]);
    return { view: 'order', canonicalPath: `/order/${orderId}`, orderId };
  }

  if (PORTAL_ALIASES.has(normalized)) {
    return { view: 'marketplace', canonicalPath: '/', redirect: VENDOR_PORTAL_PATH };
  }

  return { view: 'not-found', canonicalPath: pathname || '/' };
}

export function pathForView(view: AppView, options: { accountTab?: AccountTab; orderId?: string } = {}): string {
  switch (view) {
    case 'for-vendors':
      return '/for-vendors';
    case 'waitlist':
      return WAITLIST_VIEW_PATH;
    case 'account':
      return options.accountTab && options.accountTab !== 'orders' ? `/account/${options.accountTab}` : '/account';
    case 'order':
      return options.orderId ? `/order/${encodeURIComponent(options.orderId)}` : '/';
    case 'reset-password':
      return '/account/reset';
    case 'verify-email':
      return '/account/verify';
    case 'oauth':
      return '/account/oauth';
    case 'ijebu-ode':
      return '/ijebu-ode';
    case 'ijagun':
      return '/ijagun';
    case 'about':
      return '/about';
    case 'privacy':
      return '/privacy';
    case 'terms':
      return '/terms';
    case 'not-found':
      return window.location.pathname;
    default:
      return '/';
  }
}
