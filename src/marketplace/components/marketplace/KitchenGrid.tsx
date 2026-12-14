import React, { useEffect } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import { useStore } from '../../lib/store';
import { discoverVendors } from '../../lib/taxonomy';
import { StatePanel } from '../common/StatePanel';
import { KitchenCard } from './KitchenCard';
import { MarketplaceEmptyState } from './MarketplaceEmptyState';

function Skeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading kitchens">
      {[0, 1, 2].map((key) => (
        <div key={key} className="rounded-3xl border border-[var(--chop-border)] bg-[var(--chop-bg)] p-4 space-y-2.5 animate-pulse">
          <div className="h-3 w-1/4 rounded bg-[var(--chop-surface)]" />
          <div className="h-5 w-2/3 rounded bg-[var(--chop-surface)]" />
          <div className="h-3 w-full rounded bg-[var(--chop-surface)]" />
          <div className="h-8 w-1/3 rounded-xl bg-[var(--chop-surface)]" />
        </div>
      ))}
    </div>
  );
}

export const KitchenGrid: React.FC = () => {
  const {
    approvedVendors,
    menuItems,
    selectedLocation,
    selectedCategory,
    selectedCollection,
    searchQuery,
    fulfillmentFilter,
    openNowOnly,
    setSelectedVendorStorefront,
    favoriteVendorIds,
    marketplaceLoading,
    marketplaceError,
    reloadMarketplace,
    route,
  } = useStore();

  useEffect(() => {
    if (route.initialModal !== 'kitchens') return;
    const timer = window.setTimeout(() => document.getElementById('kitchens')?.scrollIntoView({ behavior: 'smooth' }), 120);
    return () => window.clearTimeout(timer);
  }, [route.initialModal, marketplaceLoading]);

  const vendors = discoverVendors({ approvedVendors, menuItems, selectedLocation, selectedCategory, selectedCollection, searchQuery, fulfillmentFilter, openNowOnly });

  if (approvedVendors.length === 0 && marketplaceLoading) {
    return (
      <section id="kitchens" className="py-8 bg-[var(--chop-card)] border-y border-[var(--chop-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton />
        </div>
      </section>
    );
  }

  if (approvedVendors.length === 0 && marketplaceError) {
    return (
      <section id="kitchens" className="py-8 bg-[var(--chop-bg)]">
        <div className="max-w-md mx-auto px-4">
          <StatePanel tone="error" icon={WifiOff} title="We could not load kitchens" text={marketplaceError} action={{ label: 'Try again', onClick: reloadMarketplace }} />
        </div>
      </section>
    );
  }

  if (vendors.length === 0) return <MarketplaceEmptyState />;

  return (
    <section id="kitchens" className="py-8 sm:py-10 bg-[var(--chop-card)] border-y border-[var(--chop-border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C45B3A]">Live Kitchens</span>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded-full">
                {vendors.length} verified
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--chop-text)]">Kitchens serving {SERVICE_LOCATIONS[selectedLocation].name}</h2>
          </div>
          {marketplaceError && (
            <button type="button" onClick={reloadMarketplace} className="text-[11px] font-semibold text-[var(--chop-muted)] inline-flex items-center gap-1 hover:text-[var(--chop-text)]">
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((vendor) => (
            <KitchenCard
              key={vendor.id}
              vendor={vendor}
              menu={menuItems.filter((item) => item.vendorId === vendor.id)}
              favourite={favoriteVendorIds.includes(vendor.id)}
              onOpen={() => setSelectedVendorStorefront(vendor)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
