export type LocationArea = 'ijebu-ode' | 'ijagun';

export type MainCategorySlug =
  | 'ijebu-classics'
  | 'rice-one-pot-meals'
  | 'swallow-soups'
  | 'grills-asun-bbq'
  | 'street-food-quick-bites'
  | 'shawarma-burgers-fast-food'
  | 'breakfast-brunch'
  | 'small-chops-snacks'
  | 'bakery-sweet-treats'
  | 'drinks-refreshments'
  | 'fresh-light';

export interface FoodCategory {
  id: string;
  name: string;
  slug: MainCategorySlug;
  tagline: string;
  iconName: string;
  popularItems: string[];
  imageUrl?: string;
  imageAlt: string;
  displayOrder: number;
  isActive: boolean;
}

export interface DiscoveryCollection {
  id: string;
  slug: string;
  title: string;
  description: string;
  supportedServingSizes?: string[];
  displayOrder: number;
  isActive: boolean;
}

export interface EditorialFoodStory {
  id: string;
  number: string;
  title: string;
  editorialCategory: string;
  description: string;
  imageUrl?: string;
  imageAlt: string;
  culturalNote?: string;
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'needs_info';
export type FulfillmentFilter = 'all' | 'delivery' | 'pickup';

export interface VendorApplication {
  id: string;
  referenceNumber: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  businessCategory: string;
  vendorType?: string;
  photoUrl?: string;
  locationArea: LocationArea;
  specificAddress: string;
  landmark: string;
  description: string;
  foodCategories: string[];
  fulfillmentOptions: 'pickup' | 'delivery' | 'both';
  fulfillmentTerms?: string;
  openingHours: string;
  status: ApplicationStatus;
  adminFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Vendor {
  id: string;
  applicationId: string;
  referenceNumber?: string;
  userId?: string;
  businessName: string;
  slug: string;
  vendorType?: string;
  logoUrl?: string;
  coverUrl?: string;
  description: string;
  locationArea: LocationArea;
  address: string;
  landmark: string;
  phone: string;
  email: string;
  isVerified: boolean;
  isActivated: boolean;
  isOpen: boolean;
  isPaused: boolean;
  openingHours: string;
  preparationMinutes: number;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  deliveryAreas?: LocationArea[];
  vendorDeliveryFee?: number;
  deliveryConditions?: string;
  pickupInstructions?: string;
  rating: number;
  reviewsCount: number;
  foodCategories?: string[];
  minimumOrder: number;
  areas: LocationArea[];
  createdAt: string;
}

export interface MenuItemOptionChoice {
  id: string;
  name: string;
  priceDelta: number;
}

export interface MenuItemOption {
  id: string;
  name: string;
  isRequired: boolean;
  maxSelections: number;
  choices: MenuItemOptionChoice[];
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  price: number;
  categorySlug: MainCategorySlug | string;
  foodType?: string;
  secondaryTags?: string[];
  collectionSlugs?: string[];
  servingInfo?: string;
  imageUrl?: string;
  imageAlt?: string;
  isAvailable: boolean;
  preparationMinutes: number;
  options: MenuItemOption[];
}


export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  vendorId: string;
  vendorName: string;
  name: string;
  imageUrl?: string;
  imageAlt?: string;
  unitPrice: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions?: string;
  itemTotal: number;
}








export interface CustomerAddress {
  id: string;
  label: string;
  locationArea: LocationArea;
  street: string;
  hostelOrBuilding?: string;
  landmark: string;
  directions?: string;
  isDefault: boolean;
}


export interface SelectedOption {
  optionId: string;
  optionName: string;
  choiceId: string;
  choiceName: string;
  priceDelta: number;
}

export type OrderStatus =
  | 'awaiting_payment'
  | 'pending_acceptance'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'pay_on_delivery' | 'online';

export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderLine {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  itemTotal: number;
  options: Array<{ option: string; choices: string[] }>;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  vendorId: string;
  vendorName: string;
  vendorPhone: string;
  vendorLogoUrl: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  pickupAddress: string;
  note: string;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  status: OrderStatus;
  rejectionReason?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentNote: string;
  prepTimeMinutes: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface WaitlistEntry {
  fullName: string;
  email: string;
  phone: string;
  locationArea: LocationArea;
  interestType: 'food_lover' | 'future_vendor' | 'both';
  favouriteFoodWishlist?: string;
}

export interface CustomerUser {
  id: string;
  fullName: string;
  displayName: string;
  username?: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  preferredLocation: LocationArea;
  foodPreferences: MainCategorySlug[];
  hasPassword: boolean;
  googleLinked: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export type ComplaintCategory =
  | 'order_issue'
  | 'missing_item'
  | 'late_delivery'
  | 'quality'
  | 'payment'
  | 'account'
  | 'vendor'
  | 'other';

export interface SupportTicket {
  id: string;
  code: string;
  category: ComplaintCategory;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  resolution: string;
  orderCode: string;
  vendorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  orderCode: string;
  vendorSlug: string;
  vendorName: string;
  authorName: string;
  rating: number;
  comment: string;
  vendorReply: string;
  createdAt: string;
}

export interface PublicConfig {
  serviceFee: number;
  payOnDelivery: boolean;
  onlinePayment: boolean;
  orderingPaused: boolean;
  announcement: string;
  supportWhatsapp: string;
  supportEmail: string;
  googleSignIn: boolean;
}
