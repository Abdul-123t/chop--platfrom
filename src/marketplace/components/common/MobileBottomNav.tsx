import React, { useState } from 'react';
import {
  Compass,
  Search,
  Receipt,
  User,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../lib/store';

export const MobileBottomNav: React.FC = () => {
  const {
    activeView,
    setActiveView,
    currentUser,
    openAccountModal,
    openOrders,
    orders,
    cart,
    setIsCartDrawerOpen,
    approvedVendors,
  } = useStore();

  const [customerSection, setCustomerSection] = useState<'discover' | 'search'>('discover');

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
          document.getElementById('chop-hero-search') as HTMLInputElement | null ||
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

  const isDiscoverActive = activeView === 'marketplace' && customerSection === 'discover';
  const isSearchActive = activeView === 'marketplace' && customerSection === 'search';

  return (
    <>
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

      <nav
        aria-label="Customer Mobile Navigation"
        className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md md:hidden"
      >
        <div className="chop-glass-dock rounded-[28px] p-1.5 grid grid-cols-4 gap-1">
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
              Account
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
