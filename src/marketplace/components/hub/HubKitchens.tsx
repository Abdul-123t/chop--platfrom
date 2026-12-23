import React, { useMemo } from 'react';
import { AlertCircle, Store } from 'lucide-react';
import type { Vendor } from '../../types';
import { useStore } from '../../lib/store';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import { StatePanel } from '../common/StatePanel';
import { HubKitchenCard } from './HubKitchenCard';
import type { HubArea } from './hubEditorial';

function servesHub(vendor: Vendor, hub: HubArea): boolean {
  if (!vendor.isVerified || !vendor.isActivated) return false;
  return vendor.locationArea === hub || vendor.areas.includes(hub) || Boolean(vendor.deliveryAvailable && vendor.deliveryAreas?.includes(hub));
}

export const HubKitchens: React.FC<{ hub: HubArea }> = ({ hub }) => {
  const {
    approvedVendors,
    menuItems,
    marketplaceLoading,
    marketplaceError,
    reloadMarketplace,
    setSelectedVendorStorefront,
    setActiveView,
  } = useStore();
  const hubInfo = SERVICE_LOCATIONS[hub];
  const vendors = useMemo(() => approvedVendors.filter((vendor) => servesHub(vendor, hub)), [approvedVendors, hub]);

  const body = () => {
    if (marketplaceLoading && vendors.length === 0) {
      return <StatePanel loading title={`Loading kitchens in ${hubInfo.name}`} compact />;
    }
    if (marketplaceError && vendors.length === 0) {
      return (
        <StatePanel
          icon={AlertCircle}
          tone="error"
          title="We couldn't load kitchens right now"
          text={marketplaceError}
          action={{ label: 'Try again', onClick: reloadMarketplace }}
          compact
        />
      );
    }
    if (vendors.length === 0) {
      return (
        <div className="p-6 sm:p-8 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-11 h-11 rounded-xl bg-[var(--chop-surface)] flex items-center justify-center shrink-0 text-[#C45B3A]">
              <Store className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[var(--chop-text)]">
                Onboarding founding kitchens in {hubInfo.name}
              </h3>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
                CHOP never publishes fake restaurants or sample menus. Approved restaurants, bukkas, and food vendors serving {hubInfo.name} appear right here as soon as their menu verification is complete.
              </p>
            </div>
          </div>
          <a
            href="/for-vendors"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('for-vendors');
            }}
            className="shrink-0 py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 text-center"
          >
            Apply as a Vendor
          </a>
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {vendors.map((vendor) => (
          <HubKitchenCard
            key={vendor.id}
            vendor={vendor}
            vendorMenu={menuItems.filter((item) => item.vendorId === vendor.id)}
            onOpen={setSelectedVendorStorefront}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A]">Verified Local Businesses</span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--chop-text)]">
            Approved Kitchens Serving {hubInfo.name}
          </h2>
        </div>
        {!marketplaceLoading && !marketplaceError && (
          <span className="text-xs text-[var(--chop-muted)]">
            {vendors.length} {vendors.length === 1 ? 'kitchen' : 'kitchens'} live
          </span>
        )}
      </div>
      {body()}
    </div>
  );
};
