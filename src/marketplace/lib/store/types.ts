import type {
  CartItem,
  ComplaintCategory,
  CustomerAddress,
  CustomerUser,
  FulfillmentFilter,
  LocationArea,
  MainCategorySlug,
  MenuItem,
  Order,
  PublicConfig,
  SupportTicket,
  Vendor,
  VendorApplication,
  WaitlistEntry,
} from '../../types';
import type { ApplicationStatusDto } from '../../api/types';
import type { AccountTab, AppView, ParsedRoute } from '../routes';
import type { AuthModalStep } from './useAuthModal';
import type { CheckoutInput } from './buildOrderRequest';

export type Result = { success: boolean; error?: string };

export interface ComplaintInput {
  name: string;
  phone: string;
  email?: string;
  category: ComplaintCategory;
  message: string;
  orderId?: string;
}

export interface StoreContextType {
  route: ParsedRoute;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  navigateTo: (path: string, options?: { replace?: boolean; keepScroll?: boolean }) => void;
  goToVendorPortal: () => void;
  accountTab: AccountTab;
  openAccountModal: (tab?: AccountTab) => void;
  openOrders: () => void;
  openOrderPage: (orderId: string) => void;
  isCategoryBrowserOpen: boolean;
  setIsCategoryBrowserOpen: (open: boolean) => void;
  openCategoriesBrowser: () => void;

  selectedLocation: LocationArea;
  setSelectedLocation: (area: LocationArea) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (slug: string | null) => void;
  selectedCollection: string | null;
  setSelectedCollection: (slug: string | null) => void;
  fulfillmentFilter: FulfillmentFilter;
  setFulfillmentFilter: (filter: FulfillmentFilter) => void;
  openNowOnly: boolean;
  setOpenNowOnly: (value: boolean) => void;

  config: PublicConfig;
  configLoaded: boolean;
  approvedVendors: Vendor[];
  menuItems: MenuItem[];
  marketplaceLoading: boolean;
  marketplaceError: string | null;
  reloadMarketplace: () => void;

  currentUser: CustomerUser | null;
  authToken: string | null;
  sessionRestoring: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'signin' | 'signup';
  setAuthModalTab: (tab: 'signin' | 'signup') => void;
  authModalStep: AuthModalStep;
  setAuthModalStep: (step: AuthModalStep) => void;
  authPrefillEmail: string;
  pendingVerificationEmail: string | null;
  oauthError: string | null;
  clearOAuthError: () => void;
  openSignIn: (prefill?: string) => void;
  openSignUp: (prefill?: string) => void;
  closeAuthModal: () => void;
  startOnboarding: () => void;
  signInWithGoogle: () => Promise<{ error?: string }>;
  loginCustomer: (identifier: string, password: string) => Promise<CustomerUser>;
  registerCustomer: (data: { identifier: string; password: string; preferredLocation?: LocationArea }) => Promise<CustomerUser>;
  completeOAuth: (token: string, expiresAt: number) => Promise<CustomerUser>;
  updateCustomerProfile: (updates: {
    fullName?: string;
    displayName?: string;
    username?: string;
    phone?: string;
    foodPreferences?: MainCategorySlug[];
    preferredLocation?: LocationArea;
    onboardingCompleted?: boolean;
  }) => Promise<{ user: CustomerUser | null; error?: string }>;
  updateCustomerEmail: (email: string) => Promise<Result>;
  changeCustomerPassword: (newPassword: string, currentPassword?: string) => Promise<Result>;
  recoverCustomerPassword: (identifier: string) => Promise<Result>;
  resendCustomerVerification: () => Promise<Result>;
  refreshCustomer: () => Promise<void>;
  logoutCustomer: () => void;

  orders: Order[];
  customerOrders: Order[];
  ordersLoading: boolean;
  ordersError: string | null;
  reloadOrders: () => void;
  placeOrder: (input: CheckoutInput) => Promise<Order>;
  cancelOrder: (orderId: string, reason: string) => Promise<Order>;
  payForOrder: (orderId: string) => Promise<void>;
  reorderPastOrder: (order: Order) => { success: boolean; message?: string };

  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isOrderTrackerOpen: boolean;
  setIsOrderTrackerOpen: (open: boolean) => void;
  isHowItWorksOpen: boolean;
  setIsHowItWorksOpen: (open: boolean) => void;
  selectedVendorStorefront: Vendor | null;
  setSelectedVendorStorefront: (vendor: Vendor | null) => void;
  activeOrderToTrack: Order | null;
  setActiveOrderToTrack: (order: Order | null) => void;

  hasSeenIntro: boolean;
  replayIntro: () => void;
  dismissIntro: () => void;

  addWaitlistEntry: (entry: WaitlistEntry) => Promise<WaitlistEntry>;
  vendorApplications: VendorApplication[];
  submitVendorApplication: (
    app: Omit<VendorApplication, 'id' | 'referenceNumber' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Promise<VendorApplication>;
  checkApplicationStatus: (phone: string) => Promise<ApplicationStatusDto | null>;
  submitComplaint: (input: ComplaintInput) => Promise<SupportTicket>;

  cart: CartItem[];
  cartVendor: Vendor | undefined;
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  cartSubtotal: number;

  savedAddresses: CustomerAddress[];
  addressesLoading: boolean;
  addressesError: string | null;
  saveAddress: (address: Omit<CustomerAddress, 'id'>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;

  favoriteVendorIds: string[];
  toggleFavoriteVendor: (vendorId: string) => void;
  savedMenuItemIds: string[];
  toggleSavedMenuItem: (menuItemId: string) => void;
  favoritesError: string | null;
}
