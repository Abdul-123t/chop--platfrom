import { AppView } from './routes';
import { LocationArea, MenuItem, Vendor } from '../types';
import { getVendorSlug } from './taxonomy';

export const OFFICIAL_SITE_URL = 'https://chopp.com.ng';
export const OFFICIAL_LOGO_URL = 'https://chopp.com.ng/chop-logo.jpg';

export interface RouteSeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'restaurant' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  structuredData?: Record<string, unknown>;
}

export interface LocalHubFaqItem {
  question: string;
  answer: string;
}

export const LOCAL_HUB_FAQS: Record<LocationArea, LocalHubFaqItem[]> = {
  'ijebu-ode': [
    {
      question: 'How does food ordering in Ijebu Ode work on CHOP?',
      answer:
        'Browse approved local restaurants, bukkas, bakeries, and grill spots serving Ijebu Ode, view clear Naira menu prices, and place an order for customer pickup or vendor-arranged delivery.',
    },
    {
      question: 'Can I order food for someone in Ijebu Ode from Lagos or abroad?',
      answer:
        'Yes. You do not have to be physically in Ijebu Ode to place an order on CHOP, as long as the recipient delivery address or pickup location is within our supported service areas in Ijebu Ode or Ijagun.',
    },
    {
      question: 'Who handles food delivery in Ijebu Ode?',
      answer:
        'Verified food businesses configure their own delivery availability, supported areas, and fees—or offer direct customer pickup. CHOP clearly shows each kitchen’s fulfilment option before checkout.',
    },
  ],
  ijagun: [
    {
      question: 'Can TASUED students and residents order food near Ijagun on CHOP?',
      answer:
        'Yes. CHOP connects students, hostels, staff quarters, and residents in Ijagun with verified food vendors offering quick bites, everyday rice dishes, shawarma, grills, and traditional meals.',
    },
    {
      question: 'Can parents or friends outside Ogun State order food for someone in Ijagun?',
      answer:
        'Yes. Family or friends in Lagos, Abuja, or outside Nigeria can select meals from Ijagun kitchens or delivering Ijebu Ode vendors and set the recipient hostel, street, and landmark inside Ijagun.',
    },
    {
      question: 'Are pickup options available near TASUED campus?',
      answer:
        'Each approved vendor lists whether they support customer pickup, vendor delivery, or both, along with pickup instructions and opening hours before you confirm your order.',
    },
  ],
};

function buildFaqSchema(canonicalUrl: string, faqs: LocalHubFaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildVendorRestaurantSchema(
  vendor: Vendor,
  vendorMenu: MenuItem[]
): Record<string, unknown> {
  const slug = getVendorSlug(vendor);
  const canonicalUrl = `${OFFICIAL_SITE_URL}/store/${encodeURIComponent(slug)}`;
  const areaLabel = vendor.locationArea === 'ijagun' ? 'Ijagun' : 'Ijebu Ode';

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${canonicalUrl}#store`,
    name: vendor.businessName,
    description: vendor.description,
    url: canonicalUrl,
    servesCuisine: ['Nigerian', 'Ijebu Cuisine', ...(vendor.foodCategories || [])].slice(0, 6),
    address: {
      '@type': 'PostalAddress',
      streetAddress: vendor.landmark || vendor.address,
      addressLocality: areaLabel,
      addressRegion: 'Ogun State',
      addressCountry: 'NG',
    },
    areaServed: [
      {
        '@type': 'Place',
        name: areaLabel,
      },
    ],
  };

  if (vendor.coverUrl || vendor.logoUrl) {
    schema.image = vendor.coverUrl || vendor.logoUrl;
  }

  if (vendor.openingHours) {
    schema.openingHours = vendor.openingHours;
  }

  const availableItems = vendorMenu.filter((item) => item.isAvailable);
  if (availableItems.length > 0) {
    schema.hasMenu = {
      '@type': 'Menu',
      hasMenuSection: [
        {
          '@type': 'MenuSection',
          name: 'Menu',
          hasMenuItem: availableItems.slice(0, 25).map((item) => ({
            '@type': 'MenuItem',
            name: item.name,
            description: item.description,
            offers: {
              '@type': 'Offer',
              price: String(item.price),
              priceCurrency: 'NGN',
              availability: 'https://schema.org/InStock',
            },
          })),
        },
      ],
    };
  }

  // Strictly omit aggregateRating / reviews unless genuine verified reviews exist
  if (vendor.reviewsCount > 0 && vendor.rating > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: vendor.rating,
      reviewCount: vendor.reviewsCount,
    };
  }

  return schema;
}

export function resolveRouteSeoMetadata(params: {
  activeView: AppView;
  activeVendor?: Vendor | null;
  vendorMenu?: MenuItem[];
  requestedPath?: string;
}): RouteSeoMetadata {
  const { activeView, activeVendor, vendorMenu = [] } = params;

  switch (activeView) {
    case 'marketplace':
      return {
        title: 'CHOP | Discover and Order Food in Ijebu Ode & Ijagun',
        description:
          'Discover local food businesses in Ijebu Ode and Ijagun with CHOP. Explore food, browse menus and order for yourself or someone within our service areas.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/`,
        robots: 'index, follow',
        ogType: 'website',
      };

    case 'ijebu-ode': {
      const canonicalUrl = `${OFFICIAL_SITE_URL}/ijebu-ode`;
      return {
        title: 'Food Ordering & Kitchens in Ijebu Ode | CHOP',
        description:
          'Order food online in Ijebu Ode from approved restaurants, bukkas, bakeries, and grills on CHOP — for yourself or someone in Ijebu Ode via pickup or vendor delivery.',
        canonicalUrl,
        robots: 'index, follow',
        ogType: 'website',
        structuredData: buildFaqSchema(canonicalUrl, LOCAL_HUB_FAQS['ijebu-ode']),
      };
    }

    case 'ijagun': {
      const canonicalUrl = `${OFFICIAL_SITE_URL}/ijagun`;
      return {
        title: 'Food Ordering in Ijagun & Near TASUED | CHOP',
        description:
          'Discover food near TASUED and across Ijagun on CHOP. Browse local kitchens, everyday meals, shawarma, and grills for pickup or vendor delivery inside Ijagun.',
        canonicalUrl,
        robots: 'index, follow',
        ogType: 'website',
        structuredData: buildFaqSchema(canonicalUrl, LOCAL_HUB_FAQS.ijagun),
      };
    }

    case 'about':
      return {
        title: 'About CHOP — Good food, closer to you. | Ijebu Ode & Ijagun',
        description:
          'Learn how CHOP connects people—nearby or ordering from Lagos, Abuja, or abroad—with local kitchens and food vendors in Ijebu Ode and Ijagun, Ogun State.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/about`,
        robots: 'index, follow',
        ogType: 'website',
      };

    case 'for-vendors':
      return {
        title: 'Partner with CHOP — Bring Your Kitchen Online | Ijebu Ode & Ijagun',
        description:
          'Apply to list your restaurant, bukka, street-food stand, bakery, or grill business on CHOP and connect with hungry customers in Ijebu Ode and Ijagun.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/for-vendors`,
        robots: 'index, follow',
        ogType: 'website',
      };

    case 'store-profile': {
      if (activeVendor && activeVendor.isVerified && activeVendor.isActivated) {
        const slug = getVendorSlug(activeVendor);
        const areaName = activeVendor.locationArea === 'ijagun' ? 'Ijagun' : 'Ijebu Ode';
        const canonicalUrl = `${OFFICIAL_SITE_URL}/store/${encodeURIComponent(slug)}`;
        return {
          title: `${activeVendor.businessName} — Menu & Ordering in ${areaName} | CHOP`,
          description: `${activeVendor.description} Browse live prices and order in ${areaName} on CHOP.`,
          canonicalUrl,
          robots: 'index, follow',
          ogType: 'restaurant',
          ogImage: activeVendor.coverUrl || activeVendor.logoUrl || OFFICIAL_LOGO_URL,
          ogImageAlt: `${activeVendor.businessName} on CHOP`,
          structuredData: buildVendorRestaurantSchema(activeVendor, vendorMenu),
        };
      }
      return {
        title: 'Kitchen Storefront | CHOP',
        description: 'View approved food businesses on CHOP in Ijebu Ode and Ijagun.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/`,
        robots: 'noindex, follow',
        ogType: 'website',
      };
    }

    case 'vendor-workspace':
      return {
        title: 'Vendor Workspace | CHOP',
        description: 'Manage your CHOP food business storefront, menu, and incoming orders.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/vendor-workspace`,
        robots: 'noindex, nofollow',
        ogType: 'website',
      };

    case 'admin-control':
      return {
        title: 'CHOP Operations Console',
        description: 'Internal CHOP marketplace administration.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/admin`,
        robots: 'noindex, nofollow',
        ogType: 'website',
      };

    case 'waitlist':
      return {
        title: 'CHOP Waitlist | Ijebu Ode & Ijagun',
        description: 'Receive launch notifications for CHOP in Ijebu Ode and Ijagun.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/waitlist`,
        robots: 'noindex, nofollow',
        ogType: 'website',
      };

    case 'not-found':
    default:
      return {
        title: 'Page Not Found | CHOP',
        description: 'The requested page could not be found on CHOP.',
        canonicalUrl: `${OFFICIAL_SITE_URL}/`,
        robots: 'noindex, nofollow',
        ogType: 'website',
      };
  }
}

export function applySeoHeadMetadata(meta: RouteSeoMetadata): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;

  const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  const imageUrl = meta.ogImage || OFFICIAL_LOGO_URL;
  const imageAlt = meta.ogImageAlt || 'CHOP official logo';

  setMeta('meta[name="description"]', 'name', 'description', meta.description);
  setMeta('meta[name="robots"]', 'name', 'robots', meta.robots);
  setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', meta.canonicalUrl);
  setMeta('meta[property="og:type"]', 'property', 'og:type', meta.ogType);
  setMeta('meta[property="og:image"]', 'property', 'og:image', imageUrl);
  setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', imageAlt);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);
  setMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', imageAlt);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', meta.canonicalUrl);

  const dynamicJsonLdId = 'chop-dynamic-jsonld';
  const existingScript = document.getElementById(dynamicJsonLdId);
  if (meta.structuredData) {
    const scriptEl = existingScript || document.createElement('script');
    scriptEl.id = dynamicJsonLdId;
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(meta.structuredData);
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}
