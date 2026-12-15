import { describeDay, todayHours } from '../../utils/hours';
import { categoryForFoodType, collectionsForFoodType } from '../lib/foodTypes';
import type { LocationArea, MenuItem, Vendor } from '../types';
import type { MarketplaceVendorDto } from './types';

export function toArea(value: string): LocationArea {
  return value === 'ijagun' ? 'ijagun' : 'ijebu-ode';
}

function areasOf(values: string[]): LocationArea[] {
  return [...new Set(values.filter((value) => value === 'ijebu-ode' || value === 'ijagun').map(toArea))];
}

export function toVendor(dto: MarketplaceVendorDto, area: LocationArea): Vendor {
  const areas = areasOf(dto.areas);
  const deliveryAreas = areasOf(dto.deliveryAreas);
  return {
    id: dto.slug,
    applicationId: dto.slug,
    businessName: dto.businessName,
    slug: dto.slug,
    vendorType: dto.vendorType || dto.category || undefined,
    logoUrl: dto.logoUrl || undefined,
    coverUrl: dto.coverUrl || undefined,
    description: dto.description || dto.tagline,
    locationArea: areas.includes(area) ? area : (areas[0] ?? toArea(dto.area)),
    address: dto.address,
    landmark: '',
    phone: dto.phone,
    email: '',
    isVerified: true,
    isActivated: true,
    isOpen: dto.isOpen,
    isPaused: !dto.canOrder,
    openingHours: describeDay(todayHours(dto.hours)),
    preparationMinutes: dto.prepTimeMinutes,
    deliveryAvailable: dto.offersDelivery,
    pickupAvailable: dto.offersPickup,
    deliveryAreas: dto.offersDelivery ? (deliveryAreas.length > 0 ? deliveryAreas : areas) : [],
    vendorDeliveryFee: dto.offersDelivery ? dto.deliveryFee : undefined,
    deliveryConditions: dto.deliveryConditions || undefined,
    pickupInstructions: dto.pickupInstructions || undefined,
    rating: dto.ratingAverage,
    reviewsCount: dto.ratingCount,
    minimumOrder: dto.minimumOrder,
    areas,
    createdAt: '',
  };
}

export function toMenuItems(dto: MarketplaceVendorDto): MenuItem[] {
  return dto.menu.flatMap((section) =>
    section.items.map((item) => ({
      id: item.id,
      vendorId: dto.slug,
      name: item.name,
      description: item.description,
      price: item.price,
      categorySlug: categoryForFoodType(item.foodType),
      foodType: section.name || undefined,
      collectionSlugs: collectionsForFoodType(item.foodType),
      servingInfo: item.servingInfo || undefined,
      imageUrl: item.imageUrl || undefined,
      imageAlt: item.name,
      isAvailable: item.available,
      preparationMinutes: dto.prepTimeMinutes,
      options: item.options.map((option) => ({
        id: option.id,
        name: option.name,
        isRequired: option.required,
        maxSelections: option.maxSelections,
        choices: option.choices,
      })),
    }))
  );
}
