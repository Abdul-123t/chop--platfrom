export type AppView =
  | 'marketplace'
  | 'ijebu-ode'
  | 'ijagun'
  | 'store-profile'
  | 'about'
  | 'for-vendors'
  | 'vendor-workspace'
  | 'admin-control'
  | 'waitlist'
  | 'not-found';

export interface ParsedRoute {
  view: AppView;
  canonicalPath: string;
  initialModal?: 'orders' | 'account' | 'cart' | 'categories';
  storeSlug?: string;
}

const VALID_MARKETPLACE_SUBROUTES: Record<string, ParsedRoute> = {
  '/': { view: 'marketplace', canonicalPath: '/' },
  '/discover': { view: 'marketplace', canonicalPath: '/' },
  '/search': { view: 'marketplace', canonicalPath: '/' },
  '/categories': { view: 'marketplace', canonicalPath: '/categories', initialModal: 'categories' },
  '/orders': { view: 'marketplace', canonicalPath: '/orders', initialModal: 'orders' },
  '/account': { view: 'marketplace', canonicalPath: '/account', initialModal: 'account' },
  '/profile': { view: 'marketplace', canonicalPath: '/account', initialModal: 'account' },
  '/cart': { view: 'marketplace', canonicalPath: '/cart', initialModal: 'cart' },
};

export function normalizePathname(pathname: string): string {
  const clean = (pathname || '/').trim().replace(/\/+$/, '');
  return clean === '' ? '/' : clean.toLowerCase();
}

export function parseAppRoute(pathname: string): ParsedRoute {
  const normalized = normalizePathname(pathname);

  if (VALID_MARKETPLACE_SUBROUTES[normalized]) {
    return VALID_MARKETPLACE_SUBROUTES[normalized];
  }

  if (normalized === '/ijebu-ode' || normalized === '/food-ordering-ijebu-ode') {
    return { view: 'ijebu-ode', canonicalPath: '/ijebu-ode' };
  }

  if (normalized === '/ijagun' || normalized === '/food-ordering-ijagun') {
    return { view: 'ijagun', canonicalPath: '/ijagun' };
  }

  if (normalized.startsWith('/store/')) {
    const rawSlug = normalized.slice('/store/'.length).split('/')[0] || '';
    const storeSlug = decodeURIComponent(rawSlug).trim();
    if (storeSlug) {
      return {
        view: 'store-profile',
        canonicalPath: `/store/${encodeURIComponent(storeSlug)}`,
        storeSlug,
      };
    }
  }

  if (normalized === '/about' || normalized === '/about-chop') {
    return { view: 'about', canonicalPath: '/about' };
  }

  if (normalized === '/for-vendors' || normalized === '/vendors') {
    return { view: 'for-vendors', canonicalPath: '/for-vendors' };
  }

  if (
    normalized === '/vendor-workspace' ||
    normalized === '/vendor-portal' ||
    normalized === '/vendor'
  ) {
    return { view: 'vendor-workspace', canonicalPath: '/vendor-workspace' };
  }

  if (normalized === '/waitlist') {
    return { view: 'waitlist', canonicalPath: '/waitlist' };
  }

  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return { view: 'admin-control', canonicalPath: '/admin' };
  }

  return { view: 'not-found', canonicalPath: pathname || '/' };
}

export function getCanonicalPathForView(view: AppView): string {
  switch (view) {
    case 'marketplace':
      return '/';
    case 'ijebu-ode':
      return '/ijebu-ode';
    case 'ijagun':
      return '/ijagun';
    case 'store-profile':
      return typeof window !== 'undefined' && window.location.pathname.startsWith('/store/')
        ? window.location.pathname
        : '/store';
    case 'about':
      return '/about';
    case 'for-vendors':
      return '/for-vendors';
    case 'vendor-workspace':
      return '/vendor-workspace';
    case 'admin-control':
      return '/admin';
    case 'waitlist':
      return '/waitlist';
    case 'not-found':
    default:
      return typeof window !== 'undefined' ? window.location.pathname : '/404';
  }
}
