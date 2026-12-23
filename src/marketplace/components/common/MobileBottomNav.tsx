import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Compass, Receipt, Search, User } from 'lucide-react';
import { useStore } from '../../lib/store';
import { MobileDockButton } from './MobileDockButton';
import { useMobileKeyboardOpen } from './useMobileKeyboardOpen';

const DISCOVER_VIEWS = new Set(['marketplace', 'ijebu-ode', 'ijagun', 'about']);
const ICON = 'w-5 h-5 stroke-[2.15] shrink-0';

function focusSearch() {
  const input =
    (document.getElementById('chop-hero-search') as HTMLInputElement | null) ||
    document.querySelector<HTMLInputElement>('input[type="text"]');
  if (input) {
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input.focus();
    return;
  }
  document.getElementById('food-categories')?.scrollIntoView({ behavior: 'smooth' });
}

export const MobileBottomNav: React.FC = () => {
  const {
    activeView,
    setActiveView,
    accountTab,
    currentUser,
    openAccountModal,
    openOrders,
    orders,
    cart,
    setIsCartDrawerOpen,
    approvedVendors,
    isOrderTrackerOpen,
  } = useStore();
  const [section, setSection] = useState<'discover' | 'search'>('discover');
  const keyboardOpen = useMobileKeyboardOpen();

  const latestActiveOrder = orders.find((o) => o.status !== 'completed' && o.status !== 'cancelled');
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const showCartPill = approvedVendors.length > 0 && cartCount > 0;

  const handleDiscover = () => {
    setSection('discover');
    if (activeView !== 'marketplace') setActiveView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = () => {
    setSection('search');
    if (activeView !== 'marketplace') setActiveView('marketplace');
    window.setTimeout(focusSearch, activeView === 'marketplace' ? 50 : 200);
  };

  const isOrdersActive = isOrderTrackerOpen || activeView === 'order' || (activeView === 'account' && accountTab === 'orders');
  const isAccountActive = activeView === 'account' && accountTab !== 'orders';
  const isSearchActive = !isOrdersActive && !isAccountActive && activeView === 'marketplace' && section === 'search';
  const isDiscoverActive = !isOrdersActive && !isAccountActive && !isSearchActive && DISCOVER_VIEWS.has(activeView);

  return createPortal(
    <div
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))' }}
      className={`fixed inset-x-0 bottom-0 z-40 px-3 sm:px-4 pointer-events-none md:hidden ${keyboardOpen ? 'hidden' : ''}`}
    >
      <div className="mx-auto w-full max-w-md flex flex-col gap-2.5">
        {showCartPill && (
          <aside aria-label="Active Cart" className="pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="w-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] rounded-2xl p-3 shadow-xl flex items-center justify-between border border-[var(--chop-border)] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#C45B3A] text-white flex items-center justify-center font-bold text-xs">{cartCount}</div>
                <span className="text-xs font-semibold">View Current Order</span>
              </div>
              <span className="text-xs font-bold text-[#C45B3A] flex items-center gap-1">Checkout &rarr;</span>
            </button>
          </aside>
        )}

        <nav aria-label="Customer Mobile Navigation" className="pointer-events-auto chop-glass-dock rounded-[28px] p-1.5 grid grid-cols-4 gap-1">
          <MobileDockButton label="Discover" ariaLabel="Discover food in Ijebu Ode and Ijagun" active={isDiscoverActive} onClick={handleDiscover}>
            <Compass className={ICON} aria-hidden="true" />
          </MobileDockButton>
          <MobileDockButton label="Search" ariaLabel="Search food and vendors" active={isSearchActive} onClick={handleSearch}>
            <Search className={ICON} aria-hidden="true" />
          </MobileDockButton>
          <MobileDockButton label="Orders" ariaLabel="View orders" active={isOrdersActive} onClick={openOrders}>
            <Receipt className={ICON} aria-hidden="true" />
            {latestActiveOrder && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#C45B3A] animate-pulse" />}
          </MobileDockButton>
          <MobileDockButton
            label="Account"
            ariaLabel={currentUser ? 'Customer account' : 'Sign in to account'}
            active={isAccountActive}
            onClick={() => openAccountModal('saved')}
          >
            {currentUser ? (
              <div className="w-5 h-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] flex items-center justify-center text-[10px] font-bold uppercase leading-none">
                {currentUser.fullName?.[0] || 'C'}
              </div>
            ) : (
              <User className={ICON} aria-hidden="true" />
            )}
          </MobileDockButton>
        </nav>
      </div>
    </div>,
    document.body
  );
};
