import {
  DiscoveryCollection,
  FoodCategory,
  FulfillmentFilter,
  LocationArea,
  MenuItem,
  Vendor,
} from '../types';
import { DISCOVERY_COLLECTIONS, FOOD_CATEGORIES, FOOD_DISCOVERY_SUGGESTIONS, FoodDiscoverySuggestion } from './constants';

export { FOOD_DISCOVERY_SUGGESTIONS };
export type { FoodDiscoverySuggestion };

export interface DiscoveredMenuItem {
  item: MenuItem;
  vendor: Vendor;
  category?: FoodCategory;
  isVendorOrderable: boolean;
}

export interface DiscoveryFilterParams {
  approvedVendors: Vendor[];
  menuItems: MenuItem[];
  selectedLocation: LocationArea;
  selectedCategory?: string | null;
  selectedCollection?: string | null;
  searchQuery?: string;
  fulfillmentFilter?: FulfillmentFilter;
  openNowOnly?: boolean;
}

const EXTRA_FOOD_ALIASES: Record<string, string[]> = {
  ikokore: ['ifokore', 'water yam', 'wateryam'],
  ifokore: ['ikokore', 'water yam', 'wateryam'],
  ebiripo: ['cocoyam'],
  ojojo: ['water yam fritters'],
  garri: ['gari', 'ijebu garri', 'ijebu gari', 'groundnut', 'cassava'],
  gari: ['garri', 'ijebu garri', 'ijebu gari', 'groundnut'],
  ofada: ['ofada rice', 'ayamase', 'designer stew'],
  jollof: ['party jollof', 'smoky jollof'],
  'white rice': ['rice and stew', 'white rice & stew'],
  beans: ['ewa', 'ewa agoyin', 'beans & plantain', 'rice and beans'],
  noodles: ['indomie', 'stir fry noodles'],
  spaghetti: ['pasta', 'jollof spaghetti', 'spag'],
  bread: ['agege bread', 'bread & egg', 'bread and egg'],
  'meat pie': ['meatpie', 'meat pies'],
  meatpie: ['meat pie', 'meat pies'],
  'sausage roll': ['sausage rolls', 'gala'],
  swallow: ['amala', 'eba', 'pounded yam', 'iyan', 'semo', 'semovita', 'fufu', 'lafun', 'soup', 'egusi', 'ewedu', 'efo'],
  amala: ['ewedu', 'gbegiri', 'abula'],
  abula: ['amala', 'ewedu', 'gbegiri'],
  iyan: ['pounded yam', 'egusi', 'efo riro'],
  efo: ['efo riro', 'vegetable soup'],
  suya: ['asun', 'kilishi', 'peppered goat'],
  asun: ['suya', 'peppered goat'],
  shawarma: ['sharwarma', 'shwarma'],
  sharwarma: ['shawarma', 'shwarma'],
  shwarma: ['shawarma', 'sharwarma'],
  boli: ['roasted plantain', 'bole'],
  bole: ['boli', 'roasted plantain'],
  dodo: ['fried plantain', 'plantain'],
  dundun: ['fried yam', 'yam chips'],
  akara: ['bean cake', 'ogi', 'pap'],
  ogi: ['pap', 'akamu'],
  'moi moi': ['moimoi', 'moin moin', 'bean pudding'],
  moimoi: ['moi moi', 'moin moin', 'bean pudding'],
  'small chops': ['puff puff', 'puff-puff', 'samosa', 'spring rolls', 'mosa', 'snacks'],
  'puff puff': ['puff-puff', 'puffpuff', 'small chops'],
  'puff-puff': ['puff puff', 'puffpuff', 'small chops'],
  zobo: ['hibiscus', 'kunu', 'tiger nut'],
  bukka: ['buka', 'mama put', 'amala', 'swallow', 'rice', 'ijebu classics'],
  buka: ['bukka', 'mama put', 'amala', 'swallow', 'rice'],
};

const FOOD_ALIASES: Record<string, string[]> = (() => {
  const combined: Record<string, string[]> = { ...EXTRA_FOOD_ALIASES };
  for (const sug of FOOD_DISCOVERY_SUGGESTIONS) {
    const key = sug.label.toLowerCase();
    const queryKey = sug.query.toLowerCase();
    const terms = Array.from(new Set([sug.label.toLowerCase(), sug.query.toLowerCase(), ...sug.aliases]));
    combined[key] = Array.from(new Set([...(combined[key] || []), ...terms]));
    combined[queryKey] = Array.from(new Set([...(combined[queryKey] || []), ...terms]));
  }
  return combined;
})();

/**
 * Resolves a food discovery suggestion and its canonical category from a user query or chip selection.
 */
export function getDiscoverySuggestionMatch(
  query: string | null | undefined
): { suggestion: FoodDiscoverySuggestion; category?: FoodCategory } | undefined {
  const clean = (query || '').trim().toLowerCase();
  if (!clean) return undefined;

  const suggestion = FOOD_DISCOVERY_SUGGESTIONS.find(
    (s) =>
      s.label.toLowerCase() === clean ||
      s.query.toLowerCase() === clean ||
      s.aliases.some((alias) => alias.toLowerCase() === clean)
  );
  if (!suggestion) return undefined;

  return {
    suggestion,
    category: getCategoryBySlug(suggestion.categorySlug),
  };
}

const QUERY_STOPWORDS = new Set(['and', 'or', 'with', 'in', 'at', 'the', 'for', 'near', 'me']);

/**
 * Expands a search query with Nigerian/Ijebu spelling variations and related terms.
 */
export function expandFoodSearchTerms(query: string): string[] {
  const clean = (query || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!clean) return [];

  const terms = new Set<string>([clean]);
  const words = clean
    .split(/[\s,&+/]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !QUERY_STOPWORDS.has(w));

  for (const w of words) {
    terms.add(w);
  }

  for (const [key, aliases] of Object.entries(FOOD_ALIASES)) {
    if (clean.includes(key) || words.includes(key)) {
      terms.add(key);
      for (const alias of aliases) terms.add(alias);
    }
  }

  return Array.from(terms);
}

/**
 * Computes relevance score (> 0 when matching) across primary name, tags/category, and description.
 */
function scoreSearchText(
  primaryText: string,
  secondaryText: string,
  normalizedQuery: string,
  expandedTerms: string[]
): number {
  const primary = primaryText.toLowerCase();
  const combined = `${primary} ${secondaryText}`.toLowerCase();

  if (primary === normalizedQuery) return 100;
  if (primary.includes(normalizedQuery)) return 80;
  if (combined.includes(normalizedQuery)) return 55;

  let bestAliasScore = 0;
  for (const term of expandedTerms) {
    if (term === normalizedQuery) continue;
    if (primary.includes(term)) {
      bestAliasScore = Math.max(bestAliasScore, 42);
    } else if (combined.includes(term)) {
      bestAliasScore = Math.max(bestAliasScore, 24);
    }
  }

  return bestAliasScore;
}

/**
 * Deterministic URL slug for a vendor storefront (?store=<slug>).
 */
export function getVendorSlug(
  vendor: Pick<Vendor, 'id' | 'businessName'> & { slug?: string }
): string {
  const explicitSlug = (vendor.slug || '').trim().toLowerCase();
  if (explicitSlug) return explicitSlug;
  const baseSlug = (vendor.businessName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return baseSlug || vendor.id;
}

/**
 * Resolves a vendor by storefront slug or ID.
 */
export function findVendorBySlug(
  vendors: Vendor[],
  slugOrId: string | null | undefined
): Vendor | undefined {
  const target = (slugOrId || '').trim().toLowerCase();
  if (!target) return undefined;

  return (
    vendors.find((v) => v.id.toLowerCase() === target) ||
    vendors.find((v) => getVendorSlug(v) === target && v.isVerified && v.isActivated) ||
    vendors.find((v) => getVendorSlug(v) === target)
  );
}

/**
 * Builds a clean shareable public storefront URL for WhatsApp, Instagram, and copy-link actions.
 */
export function getVendorShareUrl(
  vendor: Pick<Vendor, 'id' | 'businessName'> & { slug?: string },
  origin?: string
): string {
  const slug = encodeURIComponent(getVendorSlug(vendor));
  const resolvedOrigin =
    origin || (typeof window !== 'undefined' ? window.location.origin : 'https://chopp.com.ng');
  return `${resolvedOrigin.replace(/\/+$/, '')}/store/${slug}`;
}

/**
 * Returns active official main categories sorted cleanly by displayOrder.
 */
export function getActiveCategories(): FoodCategory[] {
  return FOOD_CATEGORIES.filter((cat) => cat.isActive).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

/**
 * Resolves a category record by its stable slug.
 */
export function getCategoryBySlug(slug: string | null | undefined): FoodCategory | undefined {
  if (!slug) return undefined;
  return FOOD_CATEGORIES.find((cat) => cat.isActive && cat.slug === slug);
}

/**
 * Returns active discovery collections sorted by displayOrder.
 */
export function getActiveCollections(): DiscoveryCollection[] {
  return DISCOVERY_COLLECTIONS.filter((col) => col.isActive).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

/**
 * Resolves a discovery collection by slug.
 */
export function getCollectionBySlug(
  slug: string | null | undefined
): DiscoveryCollection | undefined {
  if (!slug) return undefined;
  return DISCOVERY_COLLECTIONS.find((col) => col.isActive && col.slug === slug);
}

/**
 * Checks whether an approved, published vendor is currently accepting orders.
 * Temporarily closed or paused vendors remain discoverable but are not orderable.
 */
export function isVendorOrderable(vendor: Vendor, vendorMenu?: MenuItem[]): boolean {
  if (!vendor.isVerified || !vendor.isActivated || !vendor.isOpen || vendor.isPaused) {
    return false;
  }
  if (vendorMenu) {
    return vendorMenu.some((m) => m.vendorId === vendor.id && m.isAvailable);
  }
  return true;
}

/**
 * Derives all unique food category objects a vendor actually serves based on
 * their real published menu items (supporting multi-category stores cleanly).
 */
export function getVendorMenuCategories(vendorId: string, menuItems: MenuItem[]): FoodCategory[] {
  const seenSlugs = new Set<string>();
  const categories: FoodCategory[] = [];

  for (const item of menuItems) {
    if (item.vendorId !== vendorId) continue;
    if (seenSlugs.has(item.categorySlug)) continue;
    const cat = getCategoryBySlug(item.categorySlug);
    if (cat) {
      seenSlugs.add(item.categorySlug);
      categories.push(cat);
    }
  }

  return categories.sort((a, b) => a.displayOrder - b.displayOrder);
}

/**
 * Returns ONLY categories that contain at least one real, approved, published,
 * and currently available menu item in the selected service area.
 * Empty categories never occupy prominent discovery space.
 */
export function getPopulatedCategories(
  approvedVendors: Vendor[],
  menuItems: MenuItem[],
  selectedLocation: LocationArea
): FoodCategory[] {
  const eligibleVendorIds = new Set(
    approvedVendors
      .filter((v) => v.locationArea === selectedLocation && v.isVerified && v.isActivated)
      .map((v) => v.id)
  );

  if (eligibleVendorIds.size === 0) {
    return [];
  }

  const populatedSlugs = new Set<string>();
  for (const item of menuItems) {
    if (item.isAvailable && eligibleVendorIds.has(item.vendorId)) {
      populatedSlugs.add(item.categorySlug);
    }
  }

  return getActiveCategories().filter((cat) => populatedSlugs.has(cat.slug));
}

/**
 * Discovers actual approved, activated, available vendor menu items for the selected hub.
 * Deduplicates strictly by menu item ID so items never appear twice across tags or filters.
 */
export function discoverMenuItems({
  approvedVendors,
  menuItems,
  selectedLocation,
  selectedCategory,
  selectedCollection,
  searchQuery,
  fulfillmentFilter = 'all',
  openNowOnly = false,
}: DiscoveryFilterParams): DiscoveredMenuItem[] {
  const activeVendors = new Map<string, Vendor>();
  for (const vendor of approvedVendors) {
    const servesSelectedLocation =
      vendor.locationArea === selectedLocation ||
      (vendor.deliveryAvailable && Boolean(vendor.deliveryAreas?.includes(selectedLocation)));
    if (!servesSelectedLocation || !vendor.isVerified || !vendor.isActivated) continue;
    if (fulfillmentFilter === 'delivery' && !vendor.deliveryAvailable) continue;
    if (fulfillmentFilter === 'pickup' && !vendor.pickupAvailable) continue;
    if (openNowOnly && !isVendorOrderable(vendor)) continue;
    activeVendors.set(vendor.id, vendor);
  }

  if (activeVendors.size === 0 || menuItems.length === 0) {
    return [];
  }

  const normalizedQuery = (searchQuery || '').trim().toLowerCase();
  const expandedTerms = expandFoodSearchTerms(normalizedQuery);
  const discoveredById = new Map<string, DiscoveredMenuItem & { _score: number }>();

  for (const item of menuItems) {
    if (!item.isAvailable) continue;
    const vendor = activeVendors.get(item.vendorId);
    if (!vendor) continue;

    if (selectedCategory && item.categorySlug !== selectedCategory) {
      continue;
    }

    if (
      selectedCollection &&
      !(item.collectionSlugs && item.collectionSlugs.includes(selectedCollection))
    ) {
      continue;
    }

    const category = getCategoryBySlug(item.categorySlug);
    let score = 0;

    if (normalizedQuery) {
      const secondaryFields = [
        item.description,
        item.foodType || '',
        item.servingInfo || '',
        ...(item.secondaryTags || []),
        vendor.businessName,
        category?.name || '',
      ].join(' ');

      score = scoreSearchText(item.name, secondaryFields, normalizedQuery, expandedTerms);
      if (score <= 0) continue;
    }

    const orderable = isVendorOrderable(vendor);
    if (!discoveredById.has(item.id)) {
      discoveredById.set(item.id, {
        item,
        vendor,
        category,
        isVendorOrderable: orderable,
        _score: score + (orderable ? 5 : 0),
      });
    }
  }

  return Array.from(discoveredById.values())
    .sort((a, b) => b._score - a._score)
    .map(({ _score: _, ...discovered }) => discovered);
}

/**
 * Filters approved, activated vendors matching location, category, collection, or search query.
 * Derives vendor categories dynamically from their published menu items so multi-category kitchens
 * are discoverable across every category they serve.
 */
export function discoverVendors({
  approvedVendors,
  menuItems,
  selectedLocation,
  selectedCategory,
  selectedCollection,
  searchQuery,
  fulfillmentFilter = 'all',
  openNowOnly = false,
}: DiscoveryFilterParams): Vendor[] {
  const normalizedQuery = (searchQuery || '').trim().toLowerCase();
  const expandedTerms = expandFoodSearchTerms(normalizedQuery);
  const matched: Array<{ vendor: Vendor; score: number }> = [];

  for (const vendor of approvedVendors) {
    const servesSelectedLocation =
      vendor.locationArea === selectedLocation ||
      (vendor.deliveryAvailable && Boolean(vendor.deliveryAreas?.includes(selectedLocation)));
    if (!servesSelectedLocation || !vendor.isVerified || !vendor.isActivated) {
      continue;
    }
    if (fulfillmentFilter === 'delivery' && !vendor.deliveryAvailable) {
      continue;
    }
    if (fulfillmentFilter === 'pickup' && !vendor.pickupAvailable) {
      continue;
    }
    if (openNowOnly && !isVendorOrderable(vendor)) {
      continue;
    }

    const vendorMenu = menuItems.filter((m) => m.vendorId === vendor.id && m.isAvailable);

    if (selectedCategory) {
      const hasCategoryMenu = vendorMenu.some((m) => m.categorySlug === selectedCategory);
      if (!hasCategoryMenu) continue;
    }

    if (selectedCollection) {
      const hasCollectionMenu = vendorMenu.some((m) =>
        m.collectionSlugs?.includes(selectedCollection)
      );
      if (!hasCollectionMenu) continue;
    }

    let score = isVendorOrderable(vendor) ? 5 : 0;

    if (normalizedQuery) {
      const vendorCategoriesNames = getVendorMenuCategories(vendor.id, vendorMenu)
        .map((c) => c.name)
        .join(' ');
      const vendorPrimary = vendor.businessName;
      const vendorSecondary = [
        vendor.description,
        vendor.vendorType || '',
        vendor.landmark,
        vendorCategoriesNames,
        ...vendorMenu.flatMap((m) => [m.name, m.description, m.foodType || '', ...(m.secondaryTags || [])]),
      ].join(' ');

      const matchScore = scoreSearchText(vendorPrimary, vendorSecondary, normalizedQuery, expandedTerms);
      if (matchScore <= 0) continue;
      score += matchScore;
    }

    matched.push({ vendor, score });
  }

  return matched.sort((a, b) => b.score - a.score).map((m) => m.vendor);
}

export interface VendorChecklistStep {
  id: 'profile' | 'fulfillment' | 'menu' | 'clarity' | 'activation';
  label: string;
  helper: string;
  done: boolean;
  targetTab: 'store' | 'menu' | 'overview';
}

export interface VendorLaunchChecklist {
  steps: VendorChecklistStep[];
  completedCount: number;
  totalCount: number;
  percentage: number;
  isReadyToGoLive: boolean;
}

/**
 * Evaluates vendor launch readiness without inventing metrics.
 */
export function computeVendorLaunchChecklist(
  vendor: Vendor,
  vendorMenu: MenuItem[]
): VendorLaunchChecklist {
  const profileReady = Boolean(
    vendor.description.trim().length >= 12 &&
      vendor.openingHours.trim().length >= 3 &&
      vendor.landmark.trim().length >= 3
  );

  const pickupConfigured =
    vendor.pickupAvailable && Boolean(vendor.pickupInstructions?.trim().length);
  const deliveryConfigured =
    vendor.deliveryAvailable &&
    (vendor.deliveryAreas?.length || 0) > 0 &&
    Boolean(vendor.deliveryConditions?.trim().length);
  const fulfillmentReady = Boolean(
    pickupConfigured ||
      deliveryConfigured ||
      (vendor.pickupAvailable && !vendor.deliveryAvailable) ||
      (vendor.deliveryAvailable && (vendor.deliveryAreas?.length || 0) > 0)
  );

  const hasAvailableDish = vendorMenu.some((item) => item.isAvailable);
  const clarityReady =
    vendorMenu.length > 0 &&
    vendorMenu.every((item) => item.price > 0 && item.description.trim().length >= 8);
  const storefrontActive = Boolean(vendor.isActivated);

  const steps: VendorChecklistStep[] = [
    {
      id: 'profile',
      label: 'Add kitchen bio, landmark & opening hours',
      helper: 'Customers rely on accurate hours and landmarks in Ijebu Ode and Ijagun.',
      done: profileReady,
      targetTab: 'store',
    },
    {
      id: 'fulfillment',
      label: 'Set Customer Pickup or Vendor Delivery terms',
      helper: 'Specify pickup instructions or which areas your own dispatch covers.',
      done: fulfillmentReady,
      targetTab: 'store',
    },
    {
      id: 'menu',
      label: 'Publish at least 1 available dish',
      helper: 'Your kitchen becomes discoverable once at least one dish is in stock.',
      done: hasAvailableDish,
      targetTab: 'menu',
    },
    {
      id: 'clarity',
      label: 'Check dish prices (₦) & short descriptions',
      helper: 'Clear portions and pricing reduce phone back-and-forth with buyers.',
      done: clarityReady,
      targetTab: 'menu',
    },
    {
      id: 'activation',
      label: 'Activate public storefront on CHOP',
      helper: 'Switch Storefront Live so customers can browse and place orders.',
      done: storefrontActive,
      targetTab: 'overview',
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const totalCount = steps.length;

  return {
    steps,
    completedCount,
    totalCount,
    percentage: Math.round((completedCount / totalCount) * 100),
    isReadyToGoLive: profileReady && fulfillmentReady && hasAvailableDish && clarityReady,
  };
}
