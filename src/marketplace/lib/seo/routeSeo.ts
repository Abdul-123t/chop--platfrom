import type { MenuItem, Vendor } from '../../types';
import type { AppView } from '../routes';
import { ABOUT_ENTITY_QUESTIONS } from './aboutFaqs';
import { LOCAL_HUB_FAQS } from './hubFaqs';
import { VENDOR_FAQS } from './vendorFaqs';
import { buildAboutPageSchema, buildFaqSchema, buildForVendorsSchema, buildVendorRestaurantSchema, vendorPath } from './schemas';
import { DEFAULT_DESCRIPTION, DEFAULT_SOCIAL_DESCRIPTION, DEFAULT_TITLE, OFFICIAL_LOGO_URL, siteUrl } from './site';

export interface RouteSeoMetadata {
  title: string;
  description: string;
  ogDescription?: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'restaurant';
  ogImage?: string;
  ogImageAlt?: string;
  structuredData?: Record<string, unknown>;
}

const INDEX = 'index, follow';
const HIDDEN = 'noindex, nofollow';

function page(title: string, description: string, path: string, robots = INDEX): RouteSeoMetadata {
  return { title, description, canonicalUrl: siteUrl(path), robots, ogType: 'website' };
}

function hubPage(hub: 'ijebu-ode' | 'ijagun', title: string, description: string): RouteSeoMetadata {
  const meta = page(title, description, `/${hub}`);
  return { ...meta, structuredData: buildFaqSchema(meta.canonicalUrl, LOCAL_HUB_FAQS[hub]) };
}

function storePage(vendor: Vendor, vendorMenu: MenuItem[]): RouteSeoMetadata {
  const areaName = vendor.locationArea === 'ijagun' ? 'Ijagun' : 'Ijebu Ode';
  const lead = vendor.description ? `${vendor.description.trim().replace(/\.?$/, '.')} ` : '';
  return {
    title: `${vendor.businessName} | Menu & Ordering in ${areaName} | CHOP`,
    description: `${lead}Browse live prices and order in ${areaName} on CHOP.`,
    canonicalUrl: siteUrl(vendorPath(vendor)),
    robots: INDEX,
    ogType: 'restaurant',
    ogImage: vendor.coverUrl || vendor.logoUrl || OFFICIAL_LOGO_URL,
    ogImageAlt: `${vendor.businessName} on CHOP`,
    structuredData: buildVendorRestaurantSchema(vendor, vendorMenu),
  };
}

export function resolveRouteSeoMetadata(params: {
  activeView: AppView;
  storeVendor?: Vendor | null;
  storeMissing?: boolean;
  vendorMenu?: MenuItem[];
}): RouteSeoMetadata {
  const { activeView, storeVendor, storeMissing, vendorMenu = [] } = params;
  if (storeVendor) return storePage(storeVendor, vendorMenu);
  if (storeMissing) return page('Kitchen Not Found | CHOP', 'This kitchen is not currently published on CHOP.', '/', HIDDEN);

  switch (activeView) {
    case 'marketplace':
      return { ...page(DEFAULT_TITLE, DEFAULT_DESCRIPTION, '/'), ogDescription: DEFAULT_SOCIAL_DESCRIPTION };
    case 'ijebu-ode':
      return hubPage(
        'ijebu-ode',
        'Food Ordering & Kitchens in Ijebu Ode | CHOP',
        'Order food online in Ijebu Ode from approved restaurants, bukkas, bakeries, and grills on CHOP, for yourself or someone in Ijebu Ode via pickup or vendor delivery.'
      );
    case 'ijagun':
      return hubPage(
        'ijagun',
        'Food Ordering in Ijagun & Near TASUED | CHOP',
        'Discover food near TASUED and across Ijagun on CHOP. Browse local kitchens, everyday meals, shawarma, and grills for pickup or vendor delivery inside Ijagun.'
      );
    case 'about': {
      const description =
        'CHOP is a food discovery and ordering platform serving Ijebu Ode and Ijagun, Ogun State, Nigeria, operated by NAMACO TECHNOLOGY NIGERIA LIMITED.';
      const canonicalUrl = siteUrl('/about');
      return {
        ...page('About CHOP | Good food. Closer to you.', description, '/about'),
        structuredData: buildAboutPageSchema(canonicalUrl, description, ABOUT_ENTITY_QUESTIONS),
      };
    }
    case 'for-vendors': {
      const canonicalUrl = siteUrl('/for-vendors');
      return {
        ...page(
          'For Vendors | Partner with CHOP in Ijebu Ode & Ijagun',
          'Apply to list your restaurant, buka, café, street-food stand, bakery or grill business on CHOP. Learn how onboarding works and manage your storefront and orders.',
          '/for-vendors'
        ),
        structuredData: buildForVendorsSchema(canonicalUrl, VENDOR_FAQS),
      };
    }
    case 'privacy':
      return page('Privacy Policy | CHOP', 'How CHOP collects, uses and protects your personal information.', '/privacy');
    case 'terms':
      return page('Terms of Service | CHOP', 'The terms that apply when you use CHOP to discover and order food.', '/terms');
    case 'waitlist':
      return page('Join CHOP | Ijebu Ode & Ijagun', 'Get CHOP launch updates for Ijebu Ode and Ijagun.', '/join', 'noindex, follow');
    case 'not-found':
      return page('Page Not Found | CHOP', 'The requested page could not be found on CHOP.', '/', HIDDEN);
    case 'account':
      return page('My Account | CHOP', DEFAULT_DESCRIPTION, '/', HIDDEN);
    case 'order':
      return page('Order Tracking | CHOP', DEFAULT_DESCRIPTION, '/', HIDDEN);
    default:
      return page(DEFAULT_TITLE, DEFAULT_DESCRIPTION, '/', HIDDEN);
  }
}
