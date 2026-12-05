import {
  DiscoveryCollection,
  FoodCategory,
  FulfillmentFilter,
  LocationArea,
  MenuItem,
  Vendor,
} from '../types';
import { DISCOVERY_COLLECTIONS, FOOD_CATEGORIES } from './constants';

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
  const discoveredById = new Map<string, DiscoveredMenuItem>();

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

    if (normalizedQuery) {
      const searchableFields = [
        item.name,
        item.description,
        item.foodType || '',
        item.servingInfo || '',
        ...(item.secondaryTags || []),
        vendor.businessName,
        category?.name || '',
      ]
        .join(' ')
        .toLowerCase();

      if (!searchableFields.includes(normalizedQuery)) {
        continue;
      }
    }

    if (!discoveredById.has(item.id)) {
      discoveredById.set(item.id, {
        item,
        vendor,
        category,
        isVendorOrderable: isVendorOrderable(vendor),
      });
    }
  }

  return Array.from(discoveredById.values());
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

  return approvedVendors.filter((vendor) => {
    const servesSelectedLocation =
      vendor.locationArea === selectedLocation ||
      (vendor.deliveryAvailable && Boolean(vendor.deliveryAreas?.includes(selectedLocation)));
    if (!servesSelectedLocation || !vendor.isVerified || !vendor.isActivated) {
      return false;
    }
    if (fulfillmentFilter === 'delivery' && !vendor.deliveryAvailable) {
      return false;
    }
    if (fulfillmentFilter === 'pickup' && !vendor.pickupAvailable) {
      return false;
    }
    if (openNowOnly && !isVendorOrderable(vendor)) {
      return false;
    }

    const vendorMenu = menuItems.filter((m) => m.vendorId === vendor.id && m.isAvailable);

    if (selectedCategory) {
      const hasCategoryMenu = vendorMenu.some((m) => m.categorySlug === selectedCategory);
      if (!hasCategoryMenu) return false;
    }

    if (selectedCollection) {
      const hasCollectionMenu = vendorMenu.some((m) =>
        m.collectionSlugs?.includes(selectedCollection)
      );
      if (!hasCollectionMenu) return false;
    }

    if (normalizedQuery) {
      const vendorCategoriesNames = getVendorMenuCategories(vendor.id, vendorMenu)
        .map((c) => c.name)
        .join(' ');
      const matchesVendor = [
        vendor.businessName,
        vendor.description,
        vendor.vendorType || '',
        vendor.landmark,
        vendorCategoriesNames,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);

      const matchesMenu = vendorMenu.some((m) =>
        [m.name, m.description, m.foodType || '', ...(m.secondaryTags || [])]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)
      );
      if (!matchesVendor && !matchesMenu) return false;
    }

    return true;
  });
}
