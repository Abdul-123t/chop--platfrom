import type { MenuItem, Vendor } from '../../types';
import { getVendorSlug } from '../taxonomy';
import type { AboutEntityQuestion } from './aboutFaqs';
import type { LocalHubFaqItem } from './hubFaqs';
import type { VendorFaqItem } from './vendorFaqs';
import { siteUrl } from './site';

type Schema = Record<string, unknown>;

export function vendorPath(vendor: Vendor): string {
  return `/v/${encodeURIComponent(getVendorSlug(vendor))}`;
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: siteUrl(item.path),
    })),
  };
}

export function buildAboutPageSchema(canonicalUrl: string, description: string, faqs: AboutEntityQuestion[]): Schema {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${canonicalUrl}#about`,
        url: canonicalUrl,
        name: 'About CHOP | Good food. Closer to you.',
        description,
        isPartOf: { '@id': `${siteUrl('/')}#website` },
        about: { '@id': `${siteUrl('/')}#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'CHOP', item: siteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'About CHOP', item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}

export function buildForVendorsSchema(canonicalUrl: string, faqs: VendorFaqItem[]): Schema {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'CHOP', item: siteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'For Vendors', item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}

export function buildFaqSchema(canonicalUrl: string, faqs: LocalHubFaqItem[]): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonicalUrl}#faq`,
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

function menuSchema(vendorMenu: MenuItem[]): Schema | undefined {
  const available = vendorMenu.filter((item) => item.isAvailable);
  if (available.length === 0) return undefined;
  return {
    '@type': 'Menu',
    hasMenuSection: [
      {
        '@type': 'MenuSection',
        name: 'Menu',
        hasMenuItem: available.slice(0, 25).map((item) => ({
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

export function buildVendorRestaurantSchema(vendor: Vendor, vendorMenu: MenuItem[]): Schema {
  const canonicalUrl = siteUrl(vendorPath(vendor));
  const areaLabel = vendor.locationArea === 'ijagun' ? 'Ijagun' : 'Ijebu Ode';
  const schema: Schema = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${canonicalUrl}#store`,
    name: vendor.businessName,
    url: canonicalUrl,
    servesCuisine: ['Nigerian', ...(vendor.foodCategories ?? [])].slice(0, 6),
    address: {
      '@type': 'PostalAddress',
      streetAddress: vendor.landmark || vendor.address,
      addressLocality: areaLabel,
      addressRegion: 'Ogun State',
      addressCountry: 'NG',
    },
    areaServed: [{ '@type': 'Place', name: areaLabel }],
  };
  if (vendor.description) schema.description = vendor.description;
  if (vendor.coverUrl || vendor.logoUrl) schema.image = vendor.coverUrl || vendor.logoUrl;
  if (vendor.openingHours) schema.openingHours = vendor.openingHours;
  const menu = menuSchema(vendorMenu);
  if (menu) schema.hasMenu = menu;
  if (vendor.reviewsCount > 0 && vendor.rating > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: vendor.rating,
      reviewCount: vendor.reviewsCount,
    };
  }
  return schema;
}
