import React, { useEffect, useState } from 'react';
import { useStore } from '../../lib/store';
import { isVendorOrderable } from '../../lib/taxonomy';
import type { MenuItem } from '../../types';
import { ItemCustomizer } from './ItemCustomizer';
import { MobileBagStrip, StoreBag } from './StoreBag';
import { StoreHeader } from './StoreHeader';
import { StoreMenu } from './StoreMenu';
import { StorePolicyStrip } from './StorePolicyStrip';
import { StoreReviews } from './StoreReviews';

export const StorefrontModal: React.FC = () => {
  const {
    selectedVendorStorefront: vendor,
    setSelectedVendorStorefront,
    menuItems,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    setIsCartDrawerOpen,
    favoriteVendorIds,
    toggleFavoriteVendor,
    savedMenuItemIds,
    toggleSavedMenuItem,
    favoritesError,
    config,
  } = useStore();
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);

  useEffect(() => setCustomizing(null), [vendor?.id]);

  useEffect(() => {
    if (!vendor) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (customizing) setCustomizing(null);
      else setSelectedVendorStorefront(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vendor, customizing, setSelectedVendorStorefront]);

  if (!vendor) return null;

  const menu = menuItems.filter((item) => item.vendorId === vendor.id);
  const canOrder = isVendorOrderable(vendor) && !config.orderingPaused;
  const bag = cart.filter((item) => item.vendorId === vendor.id);
  const checkout = () => {
    setSelectedVendorStorefront(null);
    setIsCartDrawerOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`${vendor.businessName} menu`}
      onClick={(event) => event.target === event.currentTarget && setSelectedVendorStorefront(null)}
    >
      <div className="bg-[var(--chop-bg)] sm:rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-5xl w-full overflow-hidden flex flex-col h-full sm:h-auto sm:max-h-[90vh] relative">
        <StoreHeader
          vendor={vendor}
          canOrder={canOrder}
          isFavourite={favoriteVendorIds.includes(vendor.id)}
          onToggleFavourite={() => toggleFavoriteVendor(vendor.id)}
          onClose={() => setSelectedVendorStorefront(null)}
        />
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
          <div className="p-4 sm:p-5 overflow-y-auto flex-1 lg:col-span-8 space-y-4">
            {favoritesError && <p className="text-[11px] text-red-600 dark:text-red-400">{favoritesError}</p>}
            {config.orderingPaused && (
              <p className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs">
                Ordering on CHOP is paused for a moment. You can still browse the menu.
              </p>
            )}
            <StorePolicyStrip vendor={vendor} />
            <StoreMenu
              vendor={vendor}
              menu={menu}
              canOrder={canOrder}
              savedIds={savedMenuItemIds}
              onToggleSaved={toggleSavedMenuItem}
              onOrder={setCustomizing}
            />
            <StoreReviews vendor={vendor} />
          </div>
          <StoreBag vendor={vendor} items={bag} onRemove={removeFromCart} onQuantity={updateCartQuantity} onCheckout={checkout} />
        </div>
        <MobileBagStrip items={bag} onCheckout={checkout} />
        {customizing && (
          <ItemCustomizer
            item={customizing}
            vendor={vendor}
            onClose={() => setCustomizing(null)}
            onAdd={(item) => {
              addToCart(item);
              setCustomizing(null);
            }}
          />
        )}
      </div>
    </div>
  );
};
