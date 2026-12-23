import type { DayHours } from '../../utils/hours';

export type BackendOrderStatus =
  | 'AWAITING_PAYMENT'
  | 'PENDING'
  | 'ACCEPTED'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type BackendPaymentMethod = 'PAY_ON_DELIVERY' | 'ONLINE';

export type BackendPaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface MenuOptionDto {
  id: string;
  name: string;
  required: boolean;
  maxSelections: number;
  choices: Array<{ id: string; name: string; priceDelta: number }>;
}

export interface MarketplaceItemDto {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  foodType: string | null;
  options: MenuOptionDto[];
  servingInfo: string;
  available: boolean;
}

export interface MarketplaceVendorDto {
  slug: string;
  businessName: string;
  tagline: string;
  category: string;
  area: string;
  areas: string[];
  logoUrl: string;
  coverUrl: string;
  isOpen: boolean;
  acceptingOrders: boolean;
  offersDelivery: boolean;
  offersPickup: boolean;
  description: string;
  address: string;
  locations: string[];
  socialLink: string;
  phone: string;
  hours: DayHours[];
  deliveryFee: number;
  minimumOrder: number;
  prepTimeMinutes: number;
  canOrder: boolean;
  vendorType: string;
  deliveryAreas: string[];
  deliveryConditions: string;
  pickupInstructions: string;
  ratingAverage: number;
  ratingCount: number;
  menu: Array<{ id: string; name: string; items: MarketplaceItemDto[] }>;
}

export interface OrderLineDto {
  menuItemId: string | null;
  options: Array<{ option: string; choices: string[] }>;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDto {
  id: string;
  code: string;
  status: BackendOrderStatus;
  fulfilment: 'DELIVERY' | 'PICKUP';
  customerName: string;
  customerPhone?: string;
  address?: string;
  note?: string;
  items: OrderLineDto[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  paymentMethod: BackendPaymentMethod;
  paymentStatus: BackendPaymentStatus;
  prepTimeMinutes: number | null;
  reason: string;
  paymentNote: string;
  createdAt: string;
  acceptedAt: string;
  vendor: { slug: string; businessName: string; phone: string; logoUrl: string; address: string };
}

export interface CustomerDto {
  id: string;
  fullName: string;
  displayName: string;
  username: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  preferredArea: string;
  foodPreferences: string[];
  onboardingDone: boolean;
  hasPassword: boolean;
  googleLinked: boolean;
  createdAt: string;
}

export interface CustomerSessionDto {
  token: string;
  expiresAt: number;
  customer: CustomerDto;
}

export interface CustomerAddressDto {
  id: string;
  label: string;
  area: string;
  street: string;
  building: string;
  landmark: string;
  directions: string;
  isDefault: boolean;
}

export interface ApplicationStatusDto {
  reference: string;
  businessName: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  accountReady: boolean;
  feedback: string;
}

export interface OrderRequest {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfilment: 'DELIVERY' | 'PICKUP';
  address: string;
  note: string;
  deliveryArea?: string;
  paymentMethod: BackendPaymentMethod;
  items: Array<{ itemId: string; quantity: number; options: Array<{ optionId: string; choiceIds: string[] }> }>;
}

export interface ProfileUpdateDto {
  fullName?: string;
  displayName?: string;
  username?: string;
  email?: string;
  phone?: string;
  preferredArea?: string;
  foodPreferences?: string[];
  onboardingDone?: boolean;
}

export interface FavoritesDto {
  vendorSlugs: string[];
  menuItemIds: string[];
}

export interface ReviewDto {
  id: string;
  orderId: string;
  orderCode: string;
  vendorSlug: string;
  vendorName: string;
  authorName: string;
  rating: number;
  comment: string;
  vendorReply: string;
  hidden: boolean;
  createdAt: string;
}

export interface TicketDto {
  id: string;
  code: string;
  category: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  resolution: string;
  orderCode: string;
  vendorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketRequest {
  name: string;
  phone: string;
  email?: string;
  category: string;
  message: string;
  orderId?: string;
}
