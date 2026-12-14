import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toMenuItems, toVendor } from '../api/mappers';
import { isActiveOrder } from '../api/orderMapper';
import { useAddresses } from '../api/useAddresses';
import { useCustomerAccount } from '../api/useCustomerAccount';
import { useCustomerOrders } from '../api/useCustomerOrders';
import { useFavorites } from '../api/useFavorites';
import { useMarketplaceData } from '../api/useMarketplaceData';
import { usePublicConfig } from '../api/usePublicConfig';
import type { CartItem, Order } from '../types';
import type { AccountTab } from './routes';
import type { StoreContextType } from './store/types';
import { useAppNavigation } from './store/useAppNavigation';
import { useAuthActions } from './store/useAuthActions';
import { useAuthModal } from './store/useAuthModal';
import { useCart } from './store/useCart';
import { useDiscovery } from './store/useDiscovery';
import { useEngagement } from './store/useEngagement';
import { useIntro } from './store/useIntro';
import { useOrderActions } from './store/useOrderActions';
import { useStorefrontSelection } from './store/useStorefrontSelection';

export type { AuthModalStep } from './store/useAuthModal';

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const navigation = useAppNavigation();
  const { route, navigateTo, setActiveView } = navigation;
  const discovery = useDiscovery();
  const { config, loaded: configLoaded } = usePublicConfig();
  const marketplace = useMarketplaceData();
  const account = useCustomerAccount();
  const orders = useCustomerOrders(account.token);
  const addresses = useAddresses(account.token);
  const favorites = useFavorites(account.token);
  const cart = useCart();
  const intro = useIntro();
  const modal = useAuthModal();
  const engagement = useEngagement(account.token);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(route.initialModal === 'cart');
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isCategoryBrowserOpen, setIsCategoryBrowserOpen] = useState(route.initialModal === 'categories');
  const [activeOrderToTrack, setActiveOrderToTrack] = useState<Order | null>(null);

  const approvedVendors = useMemo(
    () => marketplace.vendors.map((vendor) => toVendor(vendor, discovery.selectedLocation)),
    [marketplace.vendors, discovery.selectedLocation]
  );
  const menuItems = useMemo(() => marketplace.vendors.flatMap(toMenuItems), [marketplace.vendors]);
  const storefront = useStorefrontSelection(route, approvedVendors, navigateTo);
  const cartVendor = cart.cart[0] ? approvedVendors.find((vendor) => vendor.id === cart.cart[0]?.vendorId) : undefined;

  const auth = useAuthActions({
    account,
    modal,
    selectedLocation: discovery.selectedLocation,
    setSelectedLocation: discovery.setSelectedLocation,
    googleEnabled: config.googleSignIn,
    isCartOpen: isCartDrawerOpen,
  });

  const showTracker = useCallback((order: Order) => {
    setActiveOrderToTrack(order);
    setIsCartDrawerOpen(false);
    setIsOrderTrackerOpen(true);
  }, []);

  const orderActions = useOrderActions({
    cart,
    orders,
    token: account.token,
    vendors: approvedVendors,
    menuItems,
    orderingPaused: config.orderingPaused,
    onPlaced: showTracker,
    onReorder: () => {
      storefront.setSelectedVendorStorefront(null);
      if (route.view !== 'marketplace') setActiveView('marketplace');
      setIsCartDrawerOpen(true);
    },
  });

  useEffect(() => {
    setActiveOrderToTrack((current) => {
      if (!current) return current;
      const latest = orders.orders.find((order) => order.id === current.id);
      return latest && (latest.status !== current.status || latest.paymentStatus !== current.paymentStatus) ? latest : current;
    });
  }, [orders.orders]);

  const openAccountModal = useCallback(
    (tab: AccountTab = 'orders') => {
      if (!account.user && !account.restoring) {
        modal.openSignIn();
        return;
      }
      setIsCartDrawerOpen(false);
      setIsOrderTrackerOpen(false);
      setActiveView('account', { accountTab: tab });
    },
    [account.user, account.restoring, modal, setActiveView]
  );

  const openOrders = useCallback(() => {
    const active = orders.orders.find(isActiveOrder);
    if (active) {
      showTracker(active);
      return;
    }
    if (account.user) openAccountModal('orders');
    else modal.openSignIn();
  }, [orders.orders, account.user, openAccountModal, modal, showTracker]);

  const openCategoriesBrowser = useCallback(() => {
    setIsCategoryBrowserOpen(true);
    if (route.view !== 'marketplace') navigateTo('/');
    window.setTimeout(() => document.getElementById('food-categories')?.scrollIntoView({ behavior: 'smooth' }), 60);
  }, [route.view, navigateTo]);

  const addToCart = useCallback(
    (item: CartItem) => {
      const existing = cart.cart.find((entry) => entry.vendorId !== item.vendorId);
      if (existing && !window.confirm(`Your bag has food from ${existing.vendorName}. Start a new order from ${item.vendorName}?`)) return;
      cart.add(item);
    },
    [cart]
  );

  const requireAccount = useCallback(
    (action: () => void) => {
      if (!account.token) {
        modal.openSignIn();
        return;
      }
      action();
    },
    [account.token, modal]
  );

  const value: StoreContextType = {
    route,
    activeView: navigation.activeView,
    setActiveView: (view) => setActiveView(view),
    navigateTo,
    goToVendorPortal: navigation.goToVendorPortal,
    accountTab: navigation.accountTab,
    openAccountModal,
    openOrders,
    openOrderPage: (orderId) => setActiveView('order', { orderId }),
    isCategoryBrowserOpen,
    setIsCategoryBrowserOpen,
    openCategoriesBrowser,
    ...discovery,
    config,
    configLoaded,
    approvedVendors,
    menuItems,
    marketplaceLoading: marketplace.loading,
    marketplaceError: marketplace.error,
    reloadMarketplace: marketplace.reload,
    currentUser: account.user,
    authToken: account.token,
    sessionRestoring: account.restoring,
    isAuthModalOpen: modal.isAuthModalOpen,
    authModalTab: modal.authModalTab,
    setAuthModalTab: modal.setAuthModalTab,
    authModalStep: modal.authModalStep,
    setAuthModalStep: modal.setAuthModalStep,
    authPrefillEmail: modal.authPrefillEmail,
    oauthError: modal.oauthError,
    clearOAuthError: modal.clearOAuthError,
    openSignIn: modal.openSignIn,
    openSignUp: modal.openSignUp,
    closeAuthModal: modal.closeAuthModal,
    startOnboarding: () => modal.showStep('onboarding-identity'),
    ...auth,
    refreshCustomer: account.refresh,
    logoutCustomer: () => {
      account.logout();
      if (route.view === 'account') setActiveView('marketplace');
    },
    orders: orders.orders,
    customerOrders: orders.orders,
    ordersLoading: orders.loading,
    ordersError: orders.error,
    reloadOrders: orders.reload,
    ...orderActions,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    isOrderTrackerOpen,
    setIsOrderTrackerOpen,
    isHowItWorksOpen,
    setIsHowItWorksOpen,
    selectedVendorStorefront: storefront.selectedVendorStorefront,
    setSelectedVendorStorefront: storefront.setSelectedVendorStorefront,
    activeOrderToTrack,
    setActiveOrderToTrack,
    ...intro,
    ...engagement,
    cart: cart.cart,
    cartVendor,
    addToCart,
    removeFromCart: cart.remove,
    updateCartQuantity: cart.changeQuantity,
    clearCart: cart.clear,
    cartSubtotal: cart.subtotal,
    savedAddresses: addresses.addresses,
    addressesLoading: addresses.loading,
    addressesError: addresses.error,
    saveAddress: addresses.save,
    deleteAddress: addresses.remove,
    setDefaultAddress: addresses.makeDefault,
    favoriteVendorIds: favorites.favoriteVendorIds,
    toggleFavoriteVendor: (vendorId) => requireAccount(() => favorites.toggleVendor(vendorId)),
    savedMenuItemIds: favorites.savedMenuItemIds,
    toggleSavedMenuItem: (itemId) => requireAccount(() => favorites.toggleItem(itemId)),
    favoritesError: favorites.error,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};
