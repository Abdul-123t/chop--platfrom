import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  LocationArea,
  VendorApplication,
  Vendor,
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  WaitlistEntry,
  CustomerAddress,
  CustomerUser,
  FulfillmentFilter,
  MainCategorySlug,
  AdminAuditLog,
  Complaint,
  RefundRecord,
  VendorSettlement,
  UserRole,
} from '../types';
import { SERVICE_LOCATIONS } from './constants';
import { findVendorBySlug, getCategoryBySlug, getCollectionBySlug, getVendorSlug } from './taxonomy';
import { AppView, getCanonicalPathForView, parseAppRoute } from './routes';
import {
  authService,
  consumeAuthIntendedDestination,
  getStoredSession,
} from './supabase';

export type AccountModalTab = 'orders' | 'saved' | 'addresses' | 'settings';

export type AuthModalStep =
  | 'welcome'
  | 'verify-email'
  | 'onboarding-identity'
  | 'onboarding-prefs'
  | 'recovery-reset';

interface StoreContextType {
  // Navigation & View
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  vendorActiveTab: 'overview' | 'orders' | 'menu' | 'store' | 'settlement' | 'analytics';
  setVendorActiveTab: (tab: 'overview' | 'orders' | 'menu' | 'store' | 'settlement' | 'analytics') => void;
  isCategoryBrowserOpen: boolean;
  setIsCategoryBrowserOpen: (open: boolean) => void;
  openCategoriesBrowser: () => void;

  // Location (Strictly Ijebu Ode and Ijagun)
  selectedLocation: LocationArea;
  setSelectedLocation: (loc: LocationArea) => void;

  // Search & Filtering
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (categorySlug: string | null) => void;
  selectedCollection: string | null;
  setSelectedCollection: (collectionSlug: string | null) => void;
  fulfillmentFilter: FulfillmentFilter;
  setFulfillmentFilter: (filter: FulfillmentFilter) => void;
  openNowOnly: boolean;
  setOpenNowOnly: (openOnly: boolean) => void;

  // Customer Authentication & Onboarding
  currentUser: CustomerUser | null;
  isAuthModalOpen: boolean;
  authModalTab: 'signin' | 'signup';
  authModalStep: AuthModalStep;
  setAuthModalStep: (step: AuthModalStep) => void;
  authPrefillEmail: string;
  pendingVerificationEmail: string | null;
  oauthError: string | null;
  clearOAuthError: () => void;
  openSignIn: (prefillEmail?: string) => void;
  openSignUp: (prefillEmail?: string) => void;
  closeAuthModal: () => void;
  setAuthModalTab: (tab: 'signin' | 'signup') => void;
  signInWithGoogle: () => Promise<{ error?: string }>;
  loginCustomer: (emailOrPhone: string, password?: string, role?: UserRole) => Promise<CustomerUser>;
  registerCustomer: (data: {
    email: string;
    password: string;
    preferredLocation?: LocationArea;
    fullName?: string;
    phone?: string;
    role?: UserRole;
  }) => Promise<{ user: CustomerUser | null; requiresEmailVerification?: boolean }>;
  updateCustomerProfile: (updates: {
    displayName?: string;
    username?: string;
    foodPreferences?: MainCategorySlug[];
    preferredLocation?: LocationArea;
    onboardingCompleted?: boolean;
    phone?: string;
  }) => Promise<{ user: CustomerUser | null; error?: string }>;
  updateCustomerEmail: (newEmail: string) => Promise<{ success: boolean; error?: string }>;
  changeCustomerPassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  recoverCustomerPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resendCustomerVerification: (email: string) => Promise<{ success: boolean; error?: string }>;
  logoutCustomer: () => void;
  customerOrders: Order[];

  // Modals & Panels
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isAccountModalOpen: boolean;
  setIsAccountModalOpen: (open: boolean) => void;
  accountModalTab: AccountModalTab;
  setAccountModalTab: (tab: AccountModalTab) => void;
  openAccountModal: (tab?: AccountModalTab) => void;
  openOrders: () => void;
  isOrderTrackerOpen: boolean;
  setIsOrderTrackerOpen: (open: boolean) => void;
  isHowItWorksOpen: boolean;
  setIsHowItWorksOpen: (open: boolean) => void;
  selectedVendorStorefront: Vendor | null;
  setSelectedVendorStorefront: (vendor: Vendor | null) => void;
  activeStoreSlug: string | null;
  openVendorStorefront: (vendor: Vendor) => void;
  activeOrderToTrack: Order | null;
  setActiveOrderToTrack: (order: Order | null) => void;

  // Intro animation
  hasSeenIntro: boolean;
  replayIntro: () => void;
  dismissIntro: () => void;

  // Waitlist Operations
  waitlistEntries: WaitlistEntry[];
  addWaitlistEntry: (entry: Omit<WaitlistEntry, 'id' | 'createdAt'>) => Promise<WaitlistEntry>;

  // Vendor Application & Onboarding
  vendorApplications: VendorApplication[];
  submitVendorApplication: (app: Omit<VendorApplication, 'id' | 'referenceNumber' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<VendorApplication>;
  updateApplicationStatus: (appId: string, status: VendorApplication['status'], feedback?: string) => void;

  // Live Vendors (Only approved vendors appear!)
  approvedVendors: Vendor[];
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItemAvailability: (itemId: string, isAvailable: boolean) => void;
  updateMenuItem: (
    itemId: string,
    updates: Partial<
      Pick<
        MenuItem,
        'price' | 'name' | 'description' | 'isAvailable' | 'categorySlug' | 'preparationMinutes' | 'imageUrl'
      >
    >
  ) => void;
  toggleVendorPauseStore: (vendorId: string) => void;
  toggleVendorOpenStatus: (vendorId: string) => void;
  toggleVendorStorefrontActivation: (vendorId: string) => void;
  updateVendorStoreProfile: (
    vendorId: string,
    updates: {
      openingHours?: string;
      description?: string;
      coverUrl?: string;
      logoUrl?: string;
      deliveryAvailable?: boolean;
      pickupAvailable?: boolean;
      deliveryAreas?: LocationArea[];
      vendorDeliveryFee?: number;
      deliveryConditions?: string;
      pickupInstructions?: string;
    }
  ) => void;
  updateVendorBankDetails: (vendorId: string, bankDetails: { bankName: string; accountNumber: string; accountName: string }) => void;
  suspendVendor: (vendorId: string, reason: string) => void;

  // Service Area Delivery Fees
  serviceAreaFees: Record<LocationArea, number>;
  updateServiceAreaDeliveryFee: (area: LocationArea, fee: number) => void;

  // Complaints & Disputes
  complaints: Complaint[];
  submitComplaint: (data: Omit<Complaint, 'id' | 'status' | 'createdAt'>) => Promise<Complaint>;
  resolveComplaint: (complaintId: string, status: Complaint['status'], resolutionNotes?: string) => void;

  // Refund Records
  refundRecords: RefundRecord[];
  processRefund: (data: Omit<RefundRecord, 'id' | 'status' | 'processedBy' | 'createdAt' | 'processedAt'>) => Promise<RefundRecord>;

  // Cart Operations
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  deliveryFee: number;
  cartTotal: number;

  // Orders
  orders: Order[];
  placeOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    fulfillmentType: 'delivery' | 'pickup';
    locationArea: LocationArea;
    deliveryDetails?: {
      street: string;
      hostelOrBuilding?: string;
      landmark: string;
      directions?: string;
      recipientName: string;
      recipientPhone: string;
    };
    paymentMethod: 'paystack' | 'flutterwave' | 'cash_on_delivery';
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, reason?: string) => void;

  // Customer Addresses & Preferences
  savedAddresses: CustomerAddress[];
  saveAddress: (address: Omit<CustomerAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  favoriteVendorIds: string[];
  toggleFavoriteVendor: (vendorId: string) => void;
  savedMenuItemIds: string[];
  toggleSavedMenuItem: (menuItemId: string) => void;
  reorderPastOrder: (order: Order) => { success: boolean; message?: string };

  // Admin Audit Logs
  auditLogs: AdminAuditLog[];
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  WAITLIST: 'chop_waitlist_entries_v1',
  APPLICATIONS: 'chop_vendor_applications_v1',
  APPROVED_VENDORS: 'chop_approved_vendors_v1',
  MENU_ITEMS: 'chop_menu_items_v1',
  ORDERS: 'chop_orders_v1',
  ADDRESSES: 'chop_saved_addresses_v1',
  AUDIT_LOGS: 'chop_audit_logs_v1',
  COMPLAINTS: 'chop_complaints_v1',
  REFUNDS: 'chop_refund_records_v1',
  SERVICE_FEES: 'chop_service_fees_v1',
  INTRO_SEEN: 'chop_intro_seen_v1',
  ACTIVE_LOCATION: 'chop_active_location_v1',
  FAVORITE_VENDORS: 'chop_favorite_vendors_v1',
  SAVED_MENU_ITEMS: 'chop_saved_menu_items_v1',
  CART: 'chop_cart_v1',
  SCOPED_CUSTOMER_DATA: 'chop_customer_scoped_data_v1',
};

interface ScopedCustomerData {
  addresses: CustomerAddress[];
  favoriteVendorIds: string[];
  savedMenuItemIds: string[];
}

function readScopedData(userId: string): ScopedCustomerData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SCOPED_CUSTOMER_DATA);
    const map: Record<string, ScopedCustomerData> = raw ? JSON.parse(raw) : {};
    if (map[userId]) return map[userId];
  } catch {
    // Ignore storage read failures
  }
  return { addresses: [], favoriteVendorIds: [], savedMenuItemIds: [] };
}

function writeScopedData(userId: string, data: ScopedCustomerData) {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SCOPED_CUSTOMER_DATA);
    const map: Record<string, ScopedCustomerData> = raw ? JSON.parse(raw) : {};
    map[userId] = data;
    localStorage.setItem(LOCAL_STORAGE_KEYS.SCOPED_CUSTOMER_DATA, JSON.stringify(map));
  } catch {
    // Ignore storage write failures
  }
}

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation & View (synced cleanly across /, /categories, /for-vendors, /vendor-workspace, /waitlist, /admin, /404)
  const initialRoute = React.useMemo(() => {
    try {
      if (typeof window !== 'undefined') {
        return parseAppRoute(window.location.pathname);
      }
    } catch {
      // Ignore URL access issues outside browser context
    }
    return { view: 'marketplace' as AppView, canonicalPath: '/' };
  }, []);

  const [activeView, setActiveViewState] = useState<AppView>(initialRoute.view);
  const [activeStoreSlug, setActiveStoreSlug] = useState<string | null>(
    initialRoute.storeSlug || null
  );
  const [isCategoryBrowserOpen, setIsCategoryBrowserOpen] = useState<boolean>(
    initialRoute.initialModal === 'categories'
  );

  const setActiveView = (view: AppView) => {
    setActiveViewState(view);
    if (view !== 'store-profile') {
      setActiveStoreSlug(null);
    }
    if (typeof window === 'undefined') return;
    try {
      const targetPath = getCanonicalPathForView(view);
      const currentPath = window.location.pathname;
      const keepSearch = view === 'marketplace' ? window.location.search : '';
      if (view !== 'not-found' && view !== 'store-profile' && currentPath !== targetPath) {
        window.history.pushState({ view }, '', `${targetPath}${keepSearch}${window.location.hash}`);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Ignore URL sync failures
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const parsed = parseAppRoute(window.location.pathname);
      setActiveViewState(parsed.view);
      setActiveStoreSlug(parsed.storeSlug || null);
      if (parsed.initialModal === 'categories') setIsCategoryBrowserOpen(true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [vendorActiveTab, setVendorActiveTab] = useState<'overview' | 'orders' | 'menu' | 'store' | 'settlement' | 'analytics'>('overview');
  
  // Location (Strictly Ijebu Ode or Ijagun)
  const [selectedLocation, setSelectedLocationState] = useState<LocationArea>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.ACTIVE_LOCATION);
    if (saved === 'ijagun') return 'ijagun';
    return 'ijebu-ode'; // Default to prime Ijebu hub
  });

  const setSelectedLocation = (loc: LocationArea) => {
    const normalized: LocationArea = loc === 'ijagun' ? 'ijagun' : 'ijebu-ode';
    setSelectedLocationState(normalized);
    localStorage.setItem(LOCAL_STORAGE_KEYS.ACTIVE_LOCATION, normalized);
  };

  // Search & Filter (Category & Collection synced with URL query params)
  const [searchQuery, setSearchQuery] = useState('');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<FulfillmentFilter>('all');
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [selectedCategory, setSelectedCategoryState] = useState<string | null>(() => {
    try {
      if (typeof window === 'undefined') return null;
      const param = new URLSearchParams(window.location.search).get('category');
      return getCategoryBySlug(param) ? param : null;
    } catch {
      return null;
    }
  });
  const [selectedCollection, setSelectedCollectionState] = useState<string | null>(() => {
    try {
      if (typeof window === 'undefined') return null;
      const param = new URLSearchParams(window.location.search).get('collection');
      return getCollectionBySlug(param) ? param : null;
    } catch {
      return null;
    }
  });

  const syncDiscoveryParamsToUrl = (categorySlug: string | null, collectionSlug: string | null) => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (categorySlug) {
        url.searchParams.set('category', categorySlug);
      } else {
        url.searchParams.delete('category');
      }
      if (collectionSlug) {
        url.searchParams.set('collection', collectionSlug);
      } else {
        url.searchParams.delete('collection');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch (e) {
      console.warn('Unable to sync category URL parameter', e);
    }
  };

  const setSelectedCategory = (categorySlug: string | null) => {
    const validSlug = categorySlug && getCategoryBySlug(categorySlug) ? categorySlug : null;
    setSelectedCategoryState(validSlug);
    syncDiscoveryParamsToUrl(validSlug, selectedCollection);
  };

  const setSelectedCollection = (collectionSlug: string | null) => {
    const validSlug = collectionSlug && getCollectionBySlug(collectionSlug) ? collectionSlug : null;
    setSelectedCollectionState(validSlug);
    syncDiscoveryParamsToUrl(selectedCategory, validSlug);
  };

  // Customer Authentication & Onboarding State
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() => {
    try {
      const sessionUser = getStoredSession()?.user;
      if (sessionUser) return sessionUser;
      const stored = localStorage.getItem('chop_current_user_v1');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'signup'>('signin');
  const [authModalStep, setAuthModalStep] = useState<AuthModalStep>('welcome');
  const [authPrefillEmail, setAuthPrefillEmail] = useState('');
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [oauthError, setOAuthError] = useState<string | null>(null);

  const clearOAuthError = () => setOAuthError(null);

  const openSignIn = (prefillEmail?: unknown) => {
    setAuthModalTab('signin');
    setAuthModalStep('welcome');
    setOAuthError(null);
    if (typeof prefillEmail === 'string' && prefillEmail.includes('@')) {
      setAuthPrefillEmail(prefillEmail);
    }
    setIsAuthModalOpen(true);
  };
  const openSignUp = (prefillEmail?: unknown) => {
    setAuthModalTab('signup');
    setAuthModalStep('welcome');
    setOAuthError(null);
    if (typeof prefillEmail === 'string' && prefillEmail.includes('@')) {
      setAuthPrefillEmail(prefillEmail);
    }
    setIsAuthModalOpen(true);
  };
  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setOAuthError(null);
  };

  const syncUserScopedPreferences = (userId: string) => {
    const scoped = readScopedData(userId);
    setSavedAddresses(scoped.addresses);
    setFavoriteVendorIds(scoped.favoriteVendorIds);
    setSavedMenuItemIds(scoped.savedMenuItemIds);
  };

  const finalizeVerifiedGuestOrders = async (user: CustomerUser) => {
    if (!user.emailVerified || !user.email) return;
    await authService.claimVerifiedGuestOrders();

    // Link local guest orders whose email explicitly matches the verified signed-in email
    setOrders((prev) => {
      let changed = false;
      const updated = prev.map((ord) => {
        if (
          ord.customerId.startsWith('guest_') &&
          ord.customerEmail.trim().toLowerCase() === user.email.trim().toLowerCase()
        ) {
          changed = true;
          return { ...ord, customerId: user.id };
        }
        return ord;
      });
      if (changed) {
        localStorage.setItem(LOCAL_STORAGE_KEYS.ORDERS, JSON.stringify(updated));
      }
      return changed ? updated : prev;
    });
  };

  const applyAuthenticatedCustomer = async (
    user: CustomerUser,
    options?: { skipModalClose?: boolean; isAdminSession?: boolean }
  ) => {
    setCurrentUser(user);
    localStorage.setItem('chop_current_user_v1', JSON.stringify(user));

    if (!options?.isAdminSession) {
      if (user.preferredLocation === 'ijebu-ode' || user.preferredLocation === 'ijagun') {
        setSelectedLocation(user.preferredLocation);
      }
      syncUserScopedPreferences(user.id);
      await finalizeVerifiedGuestOrders(user);

      if (!user.onboardingCompleted && !options?.skipModalClose) {
        setAuthModalStep('onboarding-identity');
        setIsAuthModalOpen(true);
        return;
      }
    }

    if (!options?.skipModalClose) {
      setIsAuthModalOpen(false);
    }
  };

  const signInWithGoogle = async () => {
    return authService.startGoogleOAuth({
      view: activeView,
      openCart: isCartDrawerOpen,
      vendorId: selectedVendorStorefront?.id,
    });
  };

  const loginCustomer = async (emailOrPhone: string, password?: string, role: UserRole = 'customer'): Promise<CustomerUser> => {
    const expectedAdminPin = (import.meta as any).env?.VITE_ADMIN_PIN || '2026';
    const isAdminPinValid = role === 'admin' && password === expectedAdminPin;
    const effectiveRole: UserRole = isAdminPinValid ? 'admin' : role === 'admin' ? 'customer' : role;

    if (isAdminPinValid) {
      const adminUser: CustomerUser = {
        id: `adm_${emailOrPhone.trim().toLowerCase()}`,
        fullName: 'CHOP Admin',
        displayName: 'CHOP Admin',
        email: emailOrPhone.trim().toLowerCase(),
        emailVerified: true,
        phone: '',
        role: 'admin',
        preferredLocation: selectedLocation,
        onboardingCompleted: true,
        createdAt: new Date().toISOString(),
      };
      await applyAuthenticatedCustomer(adminUser, { isAdminSession: true });
      appendAuditLog({
        adminName: adminUser.fullName,
        action: 'ADMIN_SIGNIN',
        targetType: 'customer',
        targetId: adminUser.id,
        details: `Admin "${adminUser.email}" authenticated.`,
      });
      return adminUser;
    }

    const res = await authService.login(emailOrPhone, password);
    if (res.error || !res.user) {
      throw new Error(res.error || 'Unable to sign in.');
    }

    const user: CustomerUser = {
      ...res.user,
      role: effectiveRole,
    };
    await applyAuthenticatedCustomer(user);

    appendAuditLog({
      adminName: user.displayName || user.fullName,
      action: 'CUSTOMER_SIGNIN',
      targetType: 'customer',
      targetId: user.id,
      details: `Customer "${user.displayName}" (${user.username ? '@' + user.username : user.email}) signed in.`,
    });

    return user;
  };

  const registerCustomer = async (data: {
    email: string;
    password: string;
    preferredLocation?: LocationArea;
    fullName?: string;
    phone?: string;
    role?: UserRole;
  }): Promise<{ user: CustomerUser | null; requiresEmailVerification?: boolean }> => {
    const res = await authService.register({
      email: data.email,
      password: data.password,
      preferredLocation: data.preferredLocation || selectedLocation,
      fullName: data.fullName,
      phone: data.phone,
    });
    if (res.error) {
      throw new Error(res.error);
    }

    if (res.requiresEmailVerification) {
      setPendingVerificationEmail(data.email.trim().toLowerCase());
      setAuthModalStep('verify-email');
      return { user: res.user, requiresEmailVerification: true };
    }

    if (!res.user) {
      throw new Error('Could not complete account registration.');
    }

    const user: CustomerUser = {
      ...res.user,
      role: data.role || 'customer',
    };
    await applyAuthenticatedCustomer(user);

    appendAuditLog({
      adminName: user.displayName || user.email,
      action: 'CUSTOMER_REGISTER',
      targetType: 'customer',
      targetId: user.id,
      details: `Customer account created (${user.email}).`,
    });

    return { user, requiresEmailVerification: false };
  };

  const updateCustomerProfile = async (updates: {
    displayName?: string;
    username?: string;
    foodPreferences?: MainCategorySlug[];
    preferredLocation?: LocationArea;
    onboardingCompleted?: boolean;
    phone?: string;
  }) => {
    if (!currentUser) return { user: null, error: 'Please sign in first.' };
    const res = await authService.updateProfile(currentUser.id, updates);
    if (res.user) {
      setCurrentUser(res.user);
      localStorage.setItem('chop_current_user_v1', JSON.stringify(res.user));
      if (updates.preferredLocation) {
        setSelectedLocation(updates.preferredLocation);
      }
    }
    return res;
  };

  const updateCustomerEmail = async (newEmail: string) => {
    const res = await authService.updateEmail(newEmail);
    if (res.success && currentUser) {
      const refreshed = authService.getCurrentUser();
      if (refreshed) {
        setCurrentUser(refreshed);
        localStorage.setItem('chop_current_user_v1', JSON.stringify(refreshed));
      }
    }
    return res;
  };

  const changeCustomerPassword = async (newPassword: string) => {
    return authService.changePassword(newPassword);
  };

  const recoverCustomerPassword = async (email: string) => {
    return authService.recoverPassword(email);
  };

  const resendCustomerVerification = async (email: string) => {
    return authService.resendVerificationEmail(email);
  };

  const logoutCustomer = () => {
    authService.logout();
    setCurrentUser(null);
    localStorage.removeItem('chop_current_user_v1');
    syncUserScopedPreferences('guest');
  };

  // Modals
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(
    initialRoute.initialModal === 'cart'
  );
  const [isAccountModalOpen, setIsAccountModalOpen] = useState<boolean>(
    initialRoute.initialModal === 'account' || initialRoute.initialModal === 'orders'
  );
  const [accountModalTab, setAccountModalTab] = useState<AccountModalTab>(
    initialRoute.initialModal === 'orders' ? 'orders' : 'orders'
  );
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [selectedVendorStorefront, setSelectedVendorStorefrontState] = useState<Vendor | null>(null);
  const [activeOrderToTrack, setActiveOrderToTrack] = useState<Order | null>(null);

  const openAccountModal = (tab: AccountModalTab = 'orders') => {
    setAccountModalTab(tab);
    setIsAccountModalOpen(true);
  };

  const openCategoriesBrowser = () => {
    setIsCategoryBrowserOpen(true);
    setActiveViewState('marketplace');
    if (typeof window !== 'undefined') {
      try {
        if (window.location.pathname !== '/') {
          window.history.pushState({ view: 'marketplace' }, '', `/${window.location.search}`);
        }
      } catch {
        // Ignore URL sync issue
      }
      window.setTimeout(() => {
        const el = document.getElementById('food-categories');
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const setSelectedVendorStorefront = (vendor: Vendor | null) => {
    setSelectedVendorStorefrontState(vendor);
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (vendor) {
        url.searchParams.set('store', getVendorSlug(vendor));
      } else {
        url.searchParams.delete('store');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore URL sync issues outside browser context
    }
  };

  const openVendorStorefront = (vendor: Vendor) => {
    const slug = getVendorSlug(vendor);
    setActiveStoreSlug(slug);
    setSelectedVendorStorefrontState(null);
    setActiveViewState('store-profile');
    if (typeof window !== 'undefined') {
      try {
        const targetPath = `/store/${encodeURIComponent(slug)}`;
        if (window.location.pathname !== targetPath) {
          window.history.pushState({ view: 'store-profile', storeSlug: slug }, '', targetPath);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        // Ignore URL sync failures outside browser context
      }
    }
  };

  // Intro (Respects clean sessions and ?intro=replay parameter for testing)
  const [hasSeenIntro, setHasSeenIntro] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.has('intro') || params.has('replay')) {
          return false;
        }
      }
      return sessionStorage.getItem(LOCAL_STORAGE_KEYS.INTRO_SEEN) === 'true';
    } catch {
      return false;
    }
  });

  const dismissIntro = () => {
    setHasSeenIntro(true);
    try {
      sessionStorage.setItem(LOCAL_STORAGE_KEYS.INTRO_SEEN, 'true');
    } catch (e) {
      console.warn('SessionStorage unavailable', e);
    }
  };

  const replayIntro = () => {
    try {
      sessionStorage.removeItem(LOCAL_STORAGE_KEYS.INTRO_SEEN);
    } catch (e) {
      console.warn('SessionStorage unavailable', e);
    }
    setHasSeenIntro(false);
  };

  // Waitlist State (Starts clean from real data)
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.WAITLIST);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const addWaitlistEntry = async (entry: Omit<WaitlistEntry, 'id' | 'createdAt'>): Promise<WaitlistEntry> => {
    const newEntry: WaitlistEntry = {
      ...entry,
      id: `wl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [newEntry, ...waitlistEntries];
    setWaitlistEntries(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.WAITLIST, JSON.stringify(updated));
    return newEntry;
  };

  // Vendor Applications (Empty initially — strictly NO fake data)
  const [vendorApplications, setVendorApplications] = useState<VendorApplication[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.APPLICATIONS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Approved Vendors (Empty initially — strictly NO fake vendors)
  const [approvedVendors, setApprovedVendors] = useState<Vendor[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Menu items (Empty initially)
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.MENU_ITEMS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Orders (Empty initially)
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.ORDERS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Auto-open shareable storefront links (?store=<vendor-slug>) when real approved vendors exist
  const resolvedInitialStoreParamRef = React.useRef(false);
  useEffect(() => {
    if (resolvedInitialStoreParamRef.current || typeof window === 'undefined') return;
    try {
      const storeParam = new URLSearchParams(window.location.search).get('store');
      if (!storeParam) {
        resolvedInitialStoreParamRef.current = true;
        return;
      }
      const found = findVendorBySlug(approvedVendors, storeParam);
      if (found) {
        resolvedInitialStoreParamRef.current = true;
        setSelectedVendorStorefrontState(found);
      }
    } catch {
      resolvedInitialStoreParamRef.current = true;
    }
  }, [approvedVendors]);

  // Saved Addresses (scoped per signed-in customer ID)
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>(() => {
    try {
      const uid = getStoredSession()?.user?.id || 'guest';
      const scoped = readScopedData(uid);
      if (scoped.addresses.length > 0) return scoped.addresses;
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.ADDRESSES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Complaints & Customer Inquiries
  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.COMPLAINTS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Refund Records
  const [refundRecords, setRefundRecords] = useState<RefundRecord[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.REFUNDS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Configurable Delivery Fees per Service Area (Strictly Ijebu Ode & Ijagun)
  const [serviceAreaFees, setServiceAreaFees] = useState<Record<LocationArea, number>>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.SERVICE_FEES);
      return stored
        ? JSON.parse(stored)
        : {
            'ijebu-ode': SERVICE_LOCATIONS['ijebu-ode'].deliveryBaseFee,
            ijagun: SERVICE_LOCATIONS.ijagun.deliveryBaseFee,
          };
    } catch {
      return {
        'ijebu-ode': 600,
        ijagun: 450,
      };
    }
  });

  const updateServiceAreaDeliveryFee = (area: LocationArea, fee: number) => {
    const updated = { ...serviceAreaFees, [area]: Math.max(0, fee) };
    setServiceAreaFees(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.SERVICE_FEES, JSON.stringify(updated));

    appendAuditLog({
      adminName: currentUser?.fullName || 'Admin Operator',
      action: 'DELIVERY_FEE_UPDATED',
      targetType: 'service_area',
      targetId: area,
      details: `Delivery base fee for ${SERVICE_LOCATIONS[area].name} updated to ₦${fee}.`,
    });
  };

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.AUDIT_LOGS);
      return stored ? JSON.parse(stored) : [
        {
          id: 'log-genesis',
          adminName: 'CHOP Founding Team',
          action: 'MARKETPLACE_INITIALIZED',
          targetType: 'service_area',
          targetId: 'ijebu-ode_ijagun',
          details: 'CHOP core services initialized for Ijebu Ode & Ijagun hubs.',
          timestamp: new Date().toISOString(),
        }
      ];
    } catch {
      return [];
    }
  });

  const appendAuditLog = (log: Omit<AdminAuditLog, 'id' | 'timestamp'>) => {
    const newLog: AdminAuditLog = {
      ...log,
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    const updated = [newLog, ...auditLogs];
    setAuditLogs(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(updated));
  };

  const submitVendorApplication = async (
    appData: Omit<VendorApplication, 'id' | 'referenceNumber' | 'status' | 'createdAt' | 'updatedAt'>
  ): Promise<VendorApplication> => {
    const referenceNumber = `CHP-APP-${Math.floor(100000 + Math.random() * 900000)}`;
    const newApp: VendorApplication = {
      ...appData,
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      referenceNumber,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newApp, ...vendorApplications];
    setVendorApplications(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPLICATIONS, JSON.stringify(updated));

    appendAuditLog({
      adminName: 'System Trigger',
      action: 'VENDOR_APPLICATION_SUBMITTED',
      targetType: 'vendor_application',
      targetId: newApp.id,
      details: `Application submitted for "${newApp.businessName}" (${newApp.locationArea}) [Ref: ${referenceNumber}].`,
    });

    return newApp;
  };

  const updateApplicationStatus = (
    appId: string,
    status: VendorApplication['status'],
    feedback?: string
  ) => {
    let approvedVendorInstance: Vendor | null = null;

    const updatedApps = vendorApplications.map((app) => {
      if (app.id === appId) {
        const updated = {
          ...app,
          status,
          adminFeedback: feedback,
          updatedAt: new Date().toISOString(),
        };

        // If approved, create official Vendor record with isActivated: false initially
        // Approved vendor must set up their menu/profile to activate their storefront
        if (status === 'approved' && app.status !== 'approved') {
          approvedVendorInstance = {
            id: `v_${app.id}`,
            applicationId: app.id,
            referenceNumber: app.referenceNumber,
            businessName: app.businessName,
            slug: app.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            vendorType: app.businessCategory,
            coverUrl: app.photoUrl,
            description: app.description,
            locationArea: app.locationArea,
            address: app.specificAddress,
            landmark: app.landmark,
            phone: app.phone,
            email: app.email,
            isVerified: true,
            isActivated: false, // Setup required before public appearance
            isOpen: true,
            isPaused: false,
            openingHours: app.openingHours || '8:00 AM - 9:00 PM',
            preparationMinutes: 25,
            deliveryAvailable: app.fulfillmentOptions === 'delivery' || app.fulfillmentOptions === 'both',
            pickupAvailable: app.fulfillmentOptions === 'pickup' || app.fulfillmentOptions === 'both',
            deliveryAreas: app.fulfillmentOptions === 'pickup' ? [] : [app.locationArea],
            deliveryConditions: app.fulfillmentTerms,
            rating: 0,
            reviewsCount: 0,
            foodCategories: app.foodCategories,
            commissionRate: 0.10, // 10% standard partner commission
            createdAt: new Date().toISOString(),
          };
        }
        return updated;
      }
      return app;
    });

    setVendorApplications(updatedApps);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPLICATIONS, JSON.stringify(updatedApps));

    if (approvedVendorInstance) {
      const updatedVendors = [approvedVendorInstance, ...approvedVendors];
      setApprovedVendors(updatedVendors);
      localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updatedVendors));
    }

    appendAuditLog({
      adminName: currentUser?.fullName || 'Admin Auditor',
      action: `APPLICATION_${status.toUpperCase()}`,
      targetType: 'vendor_application',
      targetId: appId,
      details: `Status set to ${status}. Feedback: ${feedback || 'None'}`,
    });
  };

  const addMenuItem = (itemData: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...itemData,
      id: `menu_${Date.now()}`,
    };
    const updated = [...menuItems, newItem];
    setMenuItems(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.MENU_ITEMS, JSON.stringify(updated));

    appendAuditLog({
      adminName: 'Vendor Action',
      action: 'MENU_ITEM_CREATED',
      targetType: 'vendor',
      targetId: itemData.vendorId,
      details: `Added "${itemData.name}" priced at ₦${itemData.price}.`,
    });
  };

  const updateMenuItemAvailability = (itemId: string, isAvailable: boolean) => {
    const updated = menuItems.map(m => m.id === itemId ? { ...m, isAvailable } : m);
    setMenuItems(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.MENU_ITEMS, JSON.stringify(updated));
  };

  const updateMenuItem = (
    itemId: string,
    updates: Partial<
      Pick<
        MenuItem,
        'price' | 'name' | 'description' | 'isAvailable' | 'categorySlug' | 'preparationMinutes' | 'imageUrl'
      >
    >
  ) => {
    const updated = menuItems.map(m => {
      if (m.id !== itemId) return m;
      const nextPrice =
        typeof updates.price === 'number' && !Number.isNaN(updates.price) && updates.price >= 0
          ? updates.price
          : m.price;
      return {
        ...m,
        ...updates,
        price: nextPrice,
      };
    });
    setMenuItems(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.MENU_ITEMS, JSON.stringify(updated));
  };

  const toggleVendorPauseStore = (vendorId: string) => {
    const updated = approvedVendors.map(v => {
      if (v.id === vendorId) {
        return { ...v, isPaused: !v.isPaused };
      }
      return v;
    });
    setApprovedVendors(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updated));

    const vendor = approvedVendors.find(v => v.id === vendorId);
    appendAuditLog({
      adminName: 'Vendor / Admin Action',
      action: vendor?.isPaused ? 'STORE_RESUMED' : 'STORE_PAUSED',
      targetType: 'vendor',
      targetId: vendorId,
      details: `Store "${vendor?.businessName}" pause status changed to ${!vendor?.isPaused}.`,
    });
  };

  const toggleVendorOpenStatus = (vendorId: string) => {
    const updated = approvedVendors.map(v => {
      if (v.id === vendorId) {
        return { ...v, isOpen: !v.isOpen };
      }
      return v;
    });
    setApprovedVendors(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updated));
  };

  const updateVendorStoreProfile = (
    vendorId: string,
    updates: {
      openingHours?: string;
      description?: string;
      coverUrl?: string;
      logoUrl?: string;
      deliveryAvailable?: boolean;
      pickupAvailable?: boolean;
      deliveryAreas?: LocationArea[];
      vendorDeliveryFee?: number;
      deliveryConditions?: string;
      pickupInstructions?: string;
    }
  ) => {
    const updated = approvedVendors.map(v => {
      if (v.id === vendorId) {
        return {
          ...v,
          ...(updates.openingHours !== undefined ? { openingHours: updates.openingHours } : {}),
          ...(updates.description !== undefined ? { description: updates.description } : {}),
          ...(updates.coverUrl !== undefined ? { coverUrl: updates.coverUrl } : {}),
          ...(updates.logoUrl !== undefined ? { logoUrl: updates.logoUrl } : {}),
          ...(updates.deliveryAvailable !== undefined ? { deliveryAvailable: updates.deliveryAvailable } : {}),
          ...(updates.pickupAvailable !== undefined ? { pickupAvailable: updates.pickupAvailable } : {}),
          ...(updates.deliveryAreas !== undefined ? { deliveryAreas: updates.deliveryAreas } : {}),
          ...(updates.vendorDeliveryFee !== undefined ? { vendorDeliveryFee: updates.vendorDeliveryFee } : {}),
          ...(updates.deliveryConditions !== undefined ? { deliveryConditions: updates.deliveryConditions } : {}),
          ...(updates.pickupInstructions !== undefined ? { pickupInstructions: updates.pickupInstructions } : {}),
        };
      }
      return v;
    });
    setApprovedVendors(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updated));
  };

  const toggleVendorStorefrontActivation = (vendorId: string) => {
    const updated = approvedVendors.map(v => {
      if (v.id === vendorId) {
        return { ...v, isActivated: !v.isActivated };
      }
      return v;
    });
    setApprovedVendors(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updated));

    const vendor = approvedVendors.find(v => v.id === vendorId);
    appendAuditLog({
      adminName: currentUser?.fullName || 'Vendor / Admin',
      action: vendor?.isActivated ? 'STOREFRONT_DEACTIVATED' : 'STOREFRONT_ACTIVATED',
      targetType: 'vendor',
      targetId: vendorId,
      details: `Storefront for "${vendor?.businessName}" is now ${!vendor?.isActivated ? 'Live on Marketplace' : 'Taken Offline'}.`,
    });
  };

  const updateVendorBankDetails = (
    vendorId: string,
    bankDetails: { bankName: string; accountNumber: string; accountName: string }
  ) => {
    const updated = approvedVendors.map(v => {
      if (v.id === vendorId) {
        return { ...v, bankDetails };
      }
      return v;
    });
    setApprovedVendors(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updated));

    appendAuditLog({
      adminName: 'Vendor Action',
      action: 'BANK_DETAILS_UPDATED',
      targetType: 'vendor',
      targetId: vendorId,
      details: `Settlement account updated (${bankDetails.bankName} - ${bankDetails.accountNumber.slice(-4)}).`,
    });
  };

  const suspendVendor = (vendorId: string, reason: string) => {
    const updated = approvedVendors.map(v => {
      if (v.id === vendorId) {
        return { ...v, isActivated: false, isPaused: true };
      }
      return v;
    });
    setApprovedVendors(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.APPROVED_VENDORS, JSON.stringify(updated));

    appendAuditLog({
      adminName: currentUser?.fullName || 'Admin Operations',
      action: 'VENDOR_SUSPENDED',
      targetType: 'vendor',
      targetId: vendorId,
      details: `Vendor suspended: "${reason}".`,
    });
  };

  // Submit and Resolve Complaints
  const submitComplaint = async (
    data: Omit<Complaint, 'id' | 'status' | 'createdAt'>
  ): Promise<Complaint> => {
    const newComplaint: Complaint = {
      ...data,
      id: `cmp_${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    const updated = [newComplaint, ...complaints];
    setComplaints(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.COMPLAINTS, JSON.stringify(updated));

    appendAuditLog({
      adminName: 'Customer Inbound',
      action: 'COMPLAINT_FILED',
      targetType: 'order',
      targetId: data.orderId,
      details: `Complaint for Order #${data.orderNumber} (${data.issueType}) submitted by ${data.customerName}.`,
    });

    return newComplaint;
  };

  const resolveComplaint = (
    complaintId: string,
    status: Complaint['status'],
    resolutionNotes?: string
  ) => {
    const updated = complaints.map(c => {
      if (c.id === complaintId) {
        return { ...c, status, resolutionNotes };
      }
      return c;
    });
    setComplaints(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.COMPLAINTS, JSON.stringify(updated));

    appendAuditLog({
      adminName: currentUser?.fullName || 'Admin Support',
      action: `COMPLAINT_${status.toUpperCase()}`,
      targetType: 'order',
      targetId: complaintId,
      details: `Complaint marked as ${status}. Resolution: ${resolutionNotes || 'None'}`,
    });
  };

  // Process Refunds
  const processRefund = async (
    data: Omit<RefundRecord, 'id' | 'status' | 'processedBy' | 'createdAt' | 'processedAt'>
  ): Promise<RefundRecord> => {
    const newRefund: RefundRecord = {
      ...data,
      id: `ref_${Date.now()}`,
      status: 'processed',
      processedBy: currentUser?.fullName || 'Admin Operations',
      createdAt: new Date().toISOString(),
      processedAt: new Date().toISOString(),
    };
    const updated = [newRefund, ...refundRecords];
    setRefundRecords(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.REFUNDS, JSON.stringify(updated));

    appendAuditLog({
      adminName: currentUser?.fullName || 'Finance Ops',
      action: 'REFUND_PROCESSED',
      targetType: 'order',
      targetId: data.orderId,
      details: `Refund of ₦${data.amount} processed for Order #${data.orderNumber}. Reason: ${data.reason}`,
    });

    return newRefund;
  };

  // Cart Management (persisted across redirects & reloads)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.CART);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart]);

  // Restore session & handle Google OAuth / Password Recovery redirects on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const outcome = await authService.handleOAuthOrRecoveryCallback(selectedLocation);
      if (!active) return;

      if (outcome.type === 'recovery') {
        if (outcome.session?.user) {
          await applyAuthenticatedCustomer(outcome.session.user, { skipModalClose: true });
        }
        setAuthModalStep('recovery-reset');
        setIsAuthModalOpen(true);
        return;
      }

      if (outcome.type === 'error' && outcome.error) {
        setOAuthError(outcome.error);
        setAuthModalStep('welcome');
        setIsAuthModalOpen(true);
        return;
      }

      if (outcome.type === 'oauth_success' && outcome.session?.user) {
        const user = outcome.session.user;
        await applyAuthenticatedCustomer(user, { skipModalClose: true });
        const dest = consumeAuthIntendedDestination();

        if (!user.onboardingCompleted) {
          setAuthModalStep('onboarding-identity');
          setIsAuthModalOpen(true);
          return;
        }

        if (dest?.view === 'marketplace' || dest?.view === 'for-vendors' || dest?.view === 'vendor-workspace' || dest?.view === 'admin-control') {
          setActiveView(dest.view);
        }
        if (dest?.openCart) {
          setIsCartDrawerOpen(true);
        }
        if (dest?.vendorId) {
          const foundVendor = approvedVendors.find((v) => v.id === dest.vendorId);
          if (foundVendor) setSelectedVendorStorefront(foundVendor);
        }
        return;
      }

      const restoredUser = await authService.restoreSession();
      if (!active) return;
      if (restoredUser) {
        setCurrentUser(restoredUser);
        localStorage.setItem('chop_current_user_v1', JSON.stringify(restoredUser));
        syncUserScopedPreferences(restoredUser.id);
        await finalizeVerifiedGuestOrders(restoredUser);
      } else {
        setCurrentUser(null);
        localStorage.removeItem('chop_current_user_v1');
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      // Check if existing item matches same menuItemId and exact options
      const existingIndex = prev.findIndex(ci => 
        ci.menuItemId === item.menuItemId &&
        JSON.stringify(ci.selectedOptions) === JSON.stringify(item.selectedOptions)
      );

      if (existingIndex > -1) {
        const copy = [...prev];
        const updatedQuantity = copy[existingIndex].quantity + item.quantity;
        copy[existingIndex] = {
          ...copy[existingIndex],
          quantity: updatedQuantity,
          itemTotal: copy[existingIndex].unitPrice * updatedQuantity +
            copy[existingIndex].selectedOptions.reduce((acc, opt) => acc + opt.priceDelta, 0) * updatedQuantity,
        };
        return copy;
      }
      return [...prev, item];
    });
    setIsCartDrawerOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.cartItemId === cartItemId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          const optionsPrice = item.selectedOptions.reduce((acc, opt) => acc + opt.priceDelta, 0);
          return {
            ...item,
            quantity: newQty,
            itemTotal: (item.unitPrice + optionsPrice) * newQty,
          };
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const clearCart = () => setCart([]);

  const cartSubtotal = cart.reduce((acc, item) => acc + item.itemTotal, 0);
  
  // Strict delivery fee validation based on chosen location rules
  const deliveryFee = cart.length > 0
    ? (serviceAreaFees[selectedLocation] || SERVICE_LOCATIONS[selectedLocation].deliveryBaseFee)
    : 0;

  const cartTotal = cartSubtotal + deliveryFee;

  // Order Placement
  const placeOrder = async (orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    fulfillmentType: 'delivery' | 'pickup';
    locationArea: LocationArea;
    deliveryDetails?: {
      street: string;
      hostelOrBuilding?: string;
      landmark: string;
      directions?: string;
      recipientName: string;
      recipientPhone: string;
    };
    paymentMethod: 'paystack' | 'flutterwave' | 'cash_on_delivery';
  }): Promise<Order> => {
    if (cart.length === 0) throw new Error('Cart is empty.');

    const vendorId = cart[0].vendorId;
    const vendorName = cart[0].vendorName;
    const targetVendor = approvedVendors.find(v => v.id === vendorId);

    if (!targetVendor || !targetVendor.isVerified || !targetVendor.isActivated) {
      throw new Error('This vendor is not currently approved for live marketplace ordering.');
    }
    if (!targetVendor.isOpen || targetVendor.isPaused) {
      throw new Error(`${vendorName} is currently closed or taking a break from orders.`);
    }
    if (orderData.fulfillmentType === 'delivery' && !targetVendor.deliveryAvailable) {
      throw new Error(`${vendorName} currently supports customer pickup only.`);
    }
    if (
      orderData.fulfillmentType === 'delivery' &&
      targetVendor.deliveryAreas &&
      targetVendor.deliveryAreas.length > 0 &&
      !targetVendor.deliveryAreas.includes(orderData.locationArea)
    ) {
      throw new Error(
        `${vendorName} currently delivers only to ${targetVendor.deliveryAreas.map(a => SERVICE_LOCATIONS[a].name).join(' & ')}.`
      );
    }
    if (orderData.fulfillmentType === 'pickup' && !targetVendor.pickupAvailable) {
      throw new Error(`${vendorName} currently supports vendor delivery only.`);
    }

    const calcDeliveryFee =
      orderData.fulfillmentType === 'delivery'
        ? targetVendor.vendorDeliveryFee !== undefined
          ? targetVendor.vendorDeliveryFee
          : serviceAreaFees[orderData.locationArea] ?? SERVICE_LOCATIONS[orderData.locationArea].deliveryBaseFee
        : 0;

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: `CHP-${Math.floor(100000 + Math.random() * 900000)}`,
      customerId: currentUser?.id || `guest_${Date.now()}`,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      customerEmail: orderData.customerEmail,
      vendorId,
      vendorName,
      locationArea: orderData.locationArea,
      fulfillmentType: orderData.fulfillmentType,
      deliveryDetails: orderData.deliveryDetails,
      items: [...cart],
      subtotal: cartSubtotal,
      deliveryFee: calcDeliveryFee,
      total: cartSubtotal + calcDeliveryFee,
      status: 'pending_acceptance',
      paymentMethod: orderData.paymentMethod,
      paymentStatus: orderData.paymentMethod === 'cash_on_delivery' ? 'unpaid' : 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [newOrder, ...orders];
    setOrders(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    appendAuditLog({
      adminName: 'Order Engine',
      action: 'ORDER_PLACED',
      targetType: 'order',
      targetId: newOrder.id,
      details: `Order #${newOrder.orderNumber} placed for ${newOrder.customerName} (Total: ₦${newOrder.total}).`,
    });

    clearCart();
    setActiveOrderToTrack(newOrder);
    setIsOrderTrackerOpen(true);

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, reason?: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status,
          rejectionReason: reason,
          updatedAt: new Date().toISOString(),
        };
      }
      return o;
    });
    setOrders(updated);
    localStorage.setItem(LOCAL_STORAGE_KEYS.ORDERS, JSON.stringify(updated));

    if (activeOrderToTrack && activeOrderToTrack.id === orderId) {
      setActiveOrderToTrack(prev => prev ? { ...prev, status, rejectionReason: reason } : null);
    }

    appendAuditLog({
      adminName: 'Vendor / Admin Action',
      action: `ORDER_STATUS_${status.toUpperCase()}`,
      targetType: 'order',
      targetId: orderId,
      details: `Order status updated to ${status}. ${reason ? `Reason: ${reason}` : ''}`,
    });
  };

  const saveAddress = (address: Omit<CustomerAddress, 'id'>) => {
    const newAddress: CustomerAddress = {
      ...address,
      id: `addr_${Date.now()}`,
    };
    const updated = [newAddress, ...savedAddresses];
    setSavedAddresses(updated);
    const uid = currentUser?.id || 'guest';
    writeScopedData(uid, {
      addresses: updated,
      favoriteVendorIds,
      savedMenuItemIds,
    });
  };

  const deleteAddress = (id: string) => {
    const updated = savedAddresses.filter(a => a.id !== id);
    setSavedAddresses(updated);
    const uid = currentUser?.id || 'guest';
    writeScopedData(uid, {
      addresses: updated,
      favoriteVendorIds,
      savedMenuItemIds,
    });
  };

  // Returning customer preferences: Saved Vendors & Saved Menu Items
  const [favoriteVendorIds, setFavoriteVendorIds] = useState<string[]>(() => {
    try {
      const uid = getStoredSession()?.user?.id || 'guest';
      const scoped = readScopedData(uid);
      if (scoped.favoriteVendorIds.length > 0) return scoped.favoriteVendorIds;
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITE_VENDORS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggleFavoriteVendor = (vendorId: string) => {
    const updated = favoriteVendorIds.includes(vendorId)
      ? favoriteVendorIds.filter(id => id !== vendorId)
      : [...favoriteVendorIds, vendorId];
    setFavoriteVendorIds(updated);
    const uid = currentUser?.id || 'guest';
    writeScopedData(uid, {
      addresses: savedAddresses,
      favoriteVendorIds: updated,
      savedMenuItemIds,
    });
  };

  const [savedMenuItemIds, setSavedMenuItemIds] = useState<string[]>(() => {
    try {
      const uid = getStoredSession()?.user?.id || 'guest';
      const scoped = readScopedData(uid);
      if (scoped.savedMenuItemIds.length > 0) return scoped.savedMenuItemIds;
      const stored = localStorage.getItem(LOCAL_STORAGE_KEYS.SAVED_MENU_ITEMS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggleSavedMenuItem = (menuItemId: string) => {
    const updated = savedMenuItemIds.includes(menuItemId)
      ? savedMenuItemIds.filter(id => id !== menuItemId)
      : [...savedMenuItemIds, menuItemId];
    setSavedMenuItemIds(updated);
    const uid = currentUser?.id || 'guest';
    writeScopedData(uid, {
      addresses: savedAddresses,
      favoriteVendorIds,
      savedMenuItemIds: updated,
    });
  };

  const customerOrders = React.useMemo(() => {
    if (!currentUser) return [];
    const normalizedEmail = currentUser.email.trim().toLowerCase();
    return orders.filter(
      (ord) =>
        ord.customerId === currentUser.id ||
        (Boolean(currentUser.emailVerified && normalizedEmail) &&
          ord.customerEmail.trim().toLowerCase() === normalizedEmail)
    );
  }, [orders, currentUser]);

  const reorderPastOrder = (order: Order): { success: boolean; message?: string } => {
    const vendor = approvedVendors.find(v => v.id === order.vendorId);
    if (!vendor || !vendor.isVerified || !vendor.isActivated) {
      return { success: false, message: `${order.vendorName} is not currently active.` };
    }
    if (!vendor.isOpen || vendor.isPaused) {
      return { success: false, message: `${vendor.businessName} is not accepting orders right now.` };
    }

    const availableCartItems: CartItem[] = [];
    for (const oldItem of order.items) {
      const liveMenuItem = menuItems.find(m => m.id === oldItem.menuItemId && m.isAvailable);
      if (liveMenuItem) {
        const optionsDelta = oldItem.selectedOptions.reduce((sum, opt) => sum + opt.priceDelta, 0);
        availableCartItems.push({
          ...oldItem,
          cartItemId: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: liveMenuItem.name,
          unitPrice: liveMenuItem.price,
          imageUrl: liveMenuItem.imageUrl,
          imageAlt: liveMenuItem.imageAlt || liveMenuItem.name,
          itemTotal: (liveMenuItem.price + optionsDelta) * oldItem.quantity,
        });
      }
    }

    if (availableCartItems.length === 0) {
      return { success: false, message: 'The items from this order are currently unavailable.' };
    }

    setCart(availableCartItems);
    setIsCartDrawerOpen(true);
    return { success: true };
  };

  const openOrders = () => {
    const active = orders.find(
      (o) => o.status !== 'completed' && o.status !== 'cancelled'
    );
    if (active) {
      setActiveOrderToTrack(active);
      setIsOrderTrackerOpen(true);
    } else {
      openAccountModal('orders');
    }
  };

  return (
    <StoreContext.Provider
      value={{
        activeView,
        setActiveView,
        vendorActiveTab,
        setVendorActiveTab,
        isCategoryBrowserOpen,
        setIsCategoryBrowserOpen,
        openCategoriesBrowser,
        selectedLocation,
        setSelectedLocation,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedCollection,
        setSelectedCollection,
        fulfillmentFilter,
        setFulfillmentFilter,
        openNowOnly,
        setOpenNowOnly,
        currentUser,
        isAuthModalOpen,
        authModalTab,
        authModalStep,
        setAuthModalStep,
        authPrefillEmail,
        pendingVerificationEmail,
        oauthError,
        clearOAuthError,
        openSignIn,
        openSignUp,
        closeAuthModal,
        setAuthModalTab,
        signInWithGoogle,
        loginCustomer,
        registerCustomer,
        updateCustomerProfile,
        updateCustomerEmail,
        changeCustomerPassword,
        recoverCustomerPassword,
        resendCustomerVerification,
        logoutCustomer,
        customerOrders,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isAccountModalOpen,
        setIsAccountModalOpen,
        accountModalTab,
        setAccountModalTab,
        openAccountModal,
        openOrders,
        isOrderTrackerOpen,
        setIsOrderTrackerOpen,
        isHowItWorksOpen,
        setIsHowItWorksOpen,
        selectedVendorStorefront,
        setSelectedVendorStorefront,
        activeStoreSlug,
        openVendorStorefront,
        activeOrderToTrack,
        setActiveOrderToTrack,
        hasSeenIntro,
        replayIntro,
        dismissIntro,
        waitlistEntries,
        addWaitlistEntry,
        vendorApplications,
        submitVendorApplication,
        updateApplicationStatus,
        approvedVendors,
        menuItems,
        addMenuItem,
        updateMenuItemAvailability,
        updateMenuItem,
        toggleVendorPauseStore,
        toggleVendorOpenStatus,
        toggleVendorStorefrontActivation,
        updateVendorStoreProfile,
        updateVendorBankDetails,
        suspendVendor,
        serviceAreaFees,
        updateServiceAreaDeliveryFee,
        complaints,
        submitComplaint,
        resolveComplaint,
        refundRecords,
        processRefund,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        deliveryFee,
        cartTotal,
        orders,
        placeOrder,
        updateOrderStatus,
        savedAddresses,
        saveAddress,
        deleteAddress,
        favoriteVendorIds,
        toggleFavoriteVendor,
        savedMenuItemIds,
        toggleSavedMenuItem,
        reorderPastOrder,
        auditLogs,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
