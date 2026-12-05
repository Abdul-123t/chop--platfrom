import React, { useState } from 'react';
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
    openSignIn,
    setIsAccountModalOpen,
    orders,
    setActiveOrderToTrack,
    setIsOrderTrackerOpen,
    cart,
    setIsCartDrawerOpen,
    approvedVendors,
  } = useStore();

  const [customerSection, setCustomerSection] = useState<'discover' | 'search'>('discover');

  // Admin workspace provides its own responsive mobile/desktop navigation
  if (activeView === 'admin-control') {
    return null;
  }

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

    return (
      <nav
        aria-label="Vendor Mobile Navigation"
        className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md md:hidden"
      >
        <div className="chop-glass-dock rounded-[28px] p-1.5 grid grid-cols-4 gap-1">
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
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-[22px] px-2 py-1.5 transition-all duration-200 select-none active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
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
                <span className={`text-[10px] tracking-tight ${isActive ? 'font-bold' : 'font-semibold'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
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
        const searchInput = document.querySelector<HTMLInputElement>(
          'input[aria-label="Search for food or a restaurant"]'
        );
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
    if (!currentUser) {
      openSignIn();
      return;
    }

    if (latestActiveOrder) {
      setActiveOrderToTrack(latestActiveOrder);
      setIsOrderTrackerOpen(true);
    } else {
      setIsAccountModalOpen(true);
    }
  };

  const handleAccount = () => {
    if (!currentUser) {
      openSignIn();
    } else {
      setIsAccountModalOpen(true);
    }
  };

  const isDiscoverActive = activeView === 'marketplace' && customerSection === 'discover';
  const isSearchActive = activeView === 'marketplace' && customerSection === 'search';

  return (
    <>
      {/* Floating Cart Action Pill above the Glass Navigation Dock */}
      {showCartPill && (
        <aside
          aria-label="Active Cart"
          className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] inset-x-4 mx-auto max-w-md z-40 md:hidden animate-in slide-in-from-bottom-2 duration-200"
        >
          <button
            type="button"
            onClick={() => setIsCartDrawerOpen(true)}
            className="w-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] rounded-2xl p-3 shadow-xl flex items-center justify-between border border-[var(--chop-border)] active:scale-[0.99] transition-transform"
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

      {/* Floating Translucent Glass Capsule Navigation Dock */}
      <nav
        aria-label="Customer Mobile Navigation"
        className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md md:hidden"
      >
        <div className="chop-glass-dock rounded-[28px] p-1.5 grid grid-cols-4 gap-1">
          {/* 1. Discover */}
          <button
            type="button"
            onClick={handleDiscover}
            aria-current={isDiscoverActive ? 'page' : undefined}
            aria-label="Discover food in Ijebu Ode and Ijagun"
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-[22px] px-2 py-1.5 transition-all duration-200 select-none active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isDiscoverActive
                ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <Compass className="w-5 h-5 stroke-[2.15]" aria-hidden="true" />
            <span className={`text-[10px] tracking-tight ${isDiscoverActive ? 'font-bold' : 'font-semibold'}`}>
              Discover
            </span>
          </button>

          {/* 2. Search */}
          <button
            type="button"
            onClick={handleSearch}
            aria-current={isSearchActive ? 'page' : undefined}
            aria-label="Search food and vendors"
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-[22px] px-2 py-1.5 transition-all duration-200 select-none active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isSearchActive
                ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <Search className="w-5 h-5 stroke-[2.15]" aria-hidden="true" />
            <span className={`text-[10px] tracking-tight ${isSearchActive ? 'font-bold' : 'font-semibold'}`}>
              Search
            </span>
          </button>

          {/* 3. Orders */}
          <button
            type="button"
            onClick={handleOrders}
            aria-label="View orders"
            className="relative flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-[22px] px-2 py-1.5 text-[var(--chop-muted)] hover:text-[var(--chop-text)] transition-all duration-200 select-none active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
          >
            <div className="relative">
              <Receipt className="w-5 h-5 stroke-[2.15]" aria-hidden="true" />
              {latestActiveOrder && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C45B3A] animate-pulse" />
              )}
            </div>
            <span className="text-[10px] font-semibold tracking-tight">Orders</span>
          </button>

          {/* 4. Account */}
          <button
            type="button"
            onClick={handleAccount}
            aria-label={currentUser ? 'Customer account' : 'Sign in to account'}
            className="flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-[22px] px-2 py-1.5 text-[var(--chop-muted)] hover:text-[var(--chop-text)] transition-all duration-200 select-none active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
          >
            <div className="relative">
              {currentUser ? (
                <div className="w-5 h-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] flex items-center justify-center text-[10px] font-bold uppercase leading-none">
                  {currentUser.fullName?.[0] || 'C'}
                </div>
              ) : (
                <User className="w-5 h-5 stroke-[2.15]" aria-hidden="true" />
              )}
            </div>
            <span className="text-[10px] font-semibold tracking-tight">
              {currentUser ? 'Account' : 'Sign In'}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
