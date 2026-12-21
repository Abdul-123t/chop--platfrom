import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Compass,
  Search,
  Receipt,
  User,
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Store,
} from 'lucide-react';
import { useStore } from '../../lib/store';

export const MobileBottomNav: React.FC = () => {
  const {
    activeView,
    setActiveView,
    vendorActiveTab,
    setVendorActiveTab,
    currentUser,
    openAccountModal,
    openOrders,
    orders,
    cart,
    setIsCartDrawerOpen,
    approvedVendors,
    isOrderTrackerOpen,
    isAccountModalOpen,
    accountModalTab,
  } = useStore();

  const [customerSection, setCustomerSection] = useState<'discover' | 'search'>('discover');
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const baselineHeightRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });

  // Prevent the fixed bottom bar from jumping into the middle of the screen
  // when a real mobile software keyboard opens on Android/iOS.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const recordBaseline = () => {
      const w = window.innerWidth;
      const h = window.visualViewport?.height || window.innerHeight;
      if (
        baselineHeightRef.current.width !== w ||
        h > baselineHeightRef.current.height
      ) {
        baselineHeightRef.current = { width: w, height: h };
      }
    };

    const isEditableTarget = (el: Element | null): boolean => {
      if (!el || !(el instanceof HTMLElement)) return false;
      if (el.isContentEditable) return true;
      const tag = el.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tag === 'INPUT') {
        const type = (el as HTMLInputElement).type;
        return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file'].includes(type);
      }
      return false;
    };

    const evaluateKeyboardState = () => {
      if (window.innerWidth >= 768) {
        setIsKeyboardOpen(false);
        return;
      }
      recordBaseline();
      const vvHeight = window.visualViewport?.height || window.innerHeight;
      const significantShrink =
        baselineHeightRef.current.height > 0 &&
        vvHeight < baselineHeightRef.current.height * 0.78;
      const editableFocused = isEditableTarget(document.activeElement);
      setIsKeyboardOpen(editableFocused && significantShrink);
    };

    recordBaseline();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', evaluateKeyboardState);
    window.addEventListener('resize', evaluateKeyboardState);
    document.addEventListener('focusin', evaluateKeyboardState);
    document.addEventListener('focusout', evaluateKeyboardState);

    return () => {
      vv?.removeEventListener('resize', evaluateKeyboardState);
      window.removeEventListener('resize', evaluateKeyboardState);
      document.removeEventListener('focusin', evaluateKeyboardState);
      document.removeEventListener('focusout', evaluateKeyboardState);
    };
  }, []);

  // Admin workspace provides its own responsive mobile/desktop navigation
  if (activeView === 'admin-control') {
    return null;
  }

  const renderToViewport = (node: React.ReactNode) => {
    if (typeof document !== 'undefined' && document.body) {
      return createPortal(node, document.body);
    }
    return node;
  };

  // ── Dedicated Vendor Glass Navigation Dock (Dashboard, Orders, Menu, Store) ──
  if (activeView === 'vendor-workspace') {
    const pendingOrdersCount = orders.filter((o) => o.status === 'pending_acceptance').length;
    const vendorItems: {
      key: 'overview' | 'orders' | 'menu' | 'store';
      label: string;
      icon: React.ReactNode;
      badge?: number;
    }[] = [
      {
        key: 'overview',
        label: 'Dashboard',
        icon: <LayoutDashboard className="w-5 h-5" aria-hidden="true" />,
      },
      {
        key: 'orders',
        label: 'Orders',
        icon: <ShoppingBag className="w-5 h-5" aria-hidden="true" />,
        badge: pendingOrdersCount,
      },
      {
        key: 'menu',
        label: 'Menu',
        icon: <UtensilsCrossed className="w-5 h-5" aria-hidden="true" />,
      },
      {
        key: 'store',
        label: 'Store',
        icon: <Store className="w-5 h-5" aria-hidden="true" />,
      },
    ];

    return renderToViewport(
      <div
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
        className={`fixed inset-x-0 bottom-0 z-40 px-3 sm:px-4 pointer-events-none md:hidden ${
          isKeyboardOpen ? 'hidden' : ''
        }`}
      >
        <nav
          aria-label="Vendor Mobile Navigation"
          className="pointer-events-auto mx-auto w-full max-w-md chop-glass-dock rounded-[28px] p-1.5 grid grid-cols-4 gap-1"
        >
          {vendorItems.map((item) => {
            const isActive = vendorActiveTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setVendorActiveTab(item.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-w-0 w-full h-[52px] rounded-[22px] px-1.5 py-1.5 transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
                  isActive
                    ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                    : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
              >
                <div className="relative">
                  {item.icon}
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#C45B3A] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // ── Customer Floating Glass Navigation Dock (Discover, Search, Orders, Account) ──
  const latestActiveOrder = orders.find(
    (o) => o.status !== 'completed' && o.status !== 'cancelled'
  );

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const showCartPill = approvedVendors.length > 0 && cartCount > 0;

  const handleDiscover = () => {
    setCustomerSection('discover');
    if (activeView === 'marketplace') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActiveView('marketplace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearch = () => {
    setCustomerSection('search');
    if (activeView !== 'marketplace') {
      setActiveView('marketplace');
    }
    setTimeout(
      () => {
        const searchInput =
          (document.getElementById('chop-hero-search') as HTMLInputElement | null) ||
          document.querySelector<HTMLInputElement>('input[type="text"]');
        if (searchInput) {
          searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          searchInput.focus();
        } else {
          const categoriesEl = document.getElementById('food-categories');
          categoriesEl?.scrollIntoView({ behavior: 'smooth' });
        }
      },
      activeView === 'marketplace' ? 50 : 200
    );
  };

  const handleOrders = () => {
    openOrders();
  };

  const handleAccount = () => {
    openAccountModal('saved');
  };

  const isOrdersActive =
    isOrderTrackerOpen || (isAccountModalOpen && accountModalTab === 'orders');
  const isAccountActive = isAccountModalOpen && accountModalTab !== 'orders';
  const isSearchActive =
    !isOrdersActive &&
    !isAccountActive &&
    activeView === 'marketplace' &&
    customerSection === 'search';
  const isDiscoverActive =
    !isOrdersActive &&
    !isAccountActive &&
    !isSearchActive &&
    (activeView === 'marketplace' ||
      activeView === 'ijebu-ode' ||
      activeView === 'ijagun' ||
      activeView === 'store-profile' ||
      activeView === 'about');

  return renderToViewport(
    <div
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
      className={`fixed inset-x-0 bottom-0 z-40 px-3 sm:px-4 pointer-events-none md:hidden ${
        isKeyboardOpen ? 'hidden' : ''
      }`}
    >
      <div className="mx-auto w-full max-w-md flex flex-col gap-2.5">
        {/* Floating Cart Action Pill stacked directly above the Glass Navigation Dock */}
        {showCartPill && (
          <aside aria-label="Active Cart" className="pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="w-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] rounded-2xl p-3 shadow-xl flex items-center justify-between border border-[var(--chop-border)] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#C45B3A] text-white flex items-center justify-center font-bold text-xs">
                  {cartCount}
                </div>
                <span className="text-xs font-semibold">View Current Order</span>
              </div>
              <span className="text-xs font-bold text-[#C45B3A] flex items-center gap-1">
                Checkout &rarr;
              </span>
            </button>
          </aside>
        )}

        {/* Fixed Bottom Translucent Glass Navigation Dock */}
        <nav
          aria-label="Customer Mobile Navigation"
          className="pointer-events-auto chop-glass-dock rounded-[28px] p-1.5 grid grid-cols-4 gap-1"
        >
          {/* 1. Discover */}
          <button
            type="button"
            onClick={handleDiscover}
            aria-current={isDiscoverActive ? 'page' : undefined}
            aria-label="Discover food in Ijebu Ode and Ijagun"
            className={`flex flex-col items-center justify-center gap-1 min-w-0 w-full h-[52px] rounded-[22px] px-1.5 py-1.5 transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isDiscoverActive
                ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <Compass className="w-5 h-5 stroke-[2.15] shrink-0" aria-hidden="true" />
            <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
              Discover
            </span>
          </button>

          {/* 2. Search */}
          <button
            type="button"
            onClick={handleSearch}
            aria-current={isSearchActive ? 'page' : undefined}
            aria-label="Search food and vendors"
            className={`flex flex-col items-center justify-center gap-1 min-w-0 w-full h-[52px] rounded-[22px] px-1.5 py-1.5 transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isSearchActive
                ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <Search className="w-5 h-5 stroke-[2.15] shrink-0" aria-hidden="true" />
            <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
              Search
            </span>
          </button>

          {/* 3. Orders */}
          <button
            type="button"
            onClick={handleOrders}
            aria-current={isOrdersActive ? 'page' : undefined}
            aria-label="View orders"
            className={`relative flex flex-col items-center justify-center gap-1 min-w-0 w-full h-[52px] rounded-[22px] px-1.5 py-1.5 transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isOrdersActive
                ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <div className="relative">
              <Receipt className="w-5 h-5 stroke-[2.15] shrink-0" aria-hidden="true" />
              {latestActiveOrder && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C45B3A] animate-pulse" />
              )}
            </div>
            <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
              Orders
            </span>
          </button>

          {/* 4. Account */}
          <button
            type="button"
            onClick={handleAccount}
            aria-current={isAccountActive ? 'page' : undefined}
            aria-label={currentUser ? 'Customer account' : 'Sign in to account'}
            className={`flex flex-col items-center justify-center gap-1 min-w-0 w-full h-[52px] rounded-[22px] px-1.5 py-1.5 transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isAccountActive
                ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <div className="relative">
              {currentUser ? (
                <div className="w-5 h-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] flex items-center justify-center text-[10px] font-bold uppercase leading-none">
                  {currentUser.fullName?.[0] || 'C'}
                </div>
              ) : (
                <User className="w-5 h-5 stroke-[2.15] shrink-0" aria-hidden="true" />
              )}
            </div>
            <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
              Account
            </span>
          </button>
        </nav>
      </div>
    </div>
  );
};
