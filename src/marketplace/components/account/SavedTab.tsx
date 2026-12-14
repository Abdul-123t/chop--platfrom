import React from 'react';
import { Bookmark, Heart, Trash2 } from 'lucide-react';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import { useStore } from '../../lib/store';
import { DishImage } from '../common/DishImage';
import { StatePanel } from '../common/StatePanel';
import { sectionLabel } from '../common/styles';

const rowClass = 'p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-center justify-between gap-3 text-xs';
const openClass = 'py-1 px-2.5 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-[11px] font-semibold hover:opacity-90';

export const SavedTab: React.FC = () => {
  const { approvedVendors, menuItems, favoriteVendorIds, savedMenuItemIds, toggleFavoriteVendor, toggleSavedMenuItem, setSelectedVendorStorefront, setActiveView, favoritesError, marketplaceLoading } = useStore();
  const vendors = approvedVendors.filter((vendor) => favoriteVendorIds.includes(vendor.id));
  const dishes = menuItems.filter((item) => savedMenuItemIds.includes(item.id));
  const open = (vendorId: string) => {
    const vendor = approvedVendors.find((entry) => entry.id === vendorId);
    if (!vendor) return;
    setActiveView('marketplace');
    setSelectedVendorStorefront(vendor);
  };

  if (marketplaceLoading && approvedVendors.length === 0) return <StatePanel loading title="Loading saved food…" compact />;

  return (
    <div className="space-y-4">
      {favoritesError && <p className="text-[11px] text-red-600 dark:text-red-400">{favoritesError}</p>}
      <section className="space-y-2">
        <h4 className={`${sectionLabel} flex items-center gap-1.5`}>
          <Heart className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
          Favourite Kitchens ({vendors.length})
        </h4>
        {vendors.length === 0 ? (
          <StatePanel icon={Heart} title="No saved kitchens yet" text="Tap the heart on any kitchen to keep it here." action={{ label: 'Browse kitchens', onClick: () => setActiveView('marketplace') }} compact />
        ) : (
          vendors.map((vendor) => (
            <div key={vendor.id} className={rowClass}>
              <div className="min-w-0">
                <p className="font-display font-bold text-[var(--chop-text)] truncate">{vendor.businessName}</p>
                <p className="text-[11px] text-[var(--chop-muted)] truncate">
                  {SERVICE_LOCATIONS[vendor.locationArea].name} · {vendor.isOpen && !vendor.isPaused ? 'Taking orders' : 'Closed now'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => open(vendor.id)} className={openClass}>
                  Open
                </button>
                <button type="button" onClick={() => toggleFavoriteVendor(vendor.id)} className="p-1 text-[var(--chop-muted)] hover:text-red-500" aria-label={`Remove ${vendor.businessName}`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
      <section className="space-y-2">
        <h4 className={`${sectionLabel} flex items-center gap-1.5`}>
          <Bookmark className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
          Saved Dishes ({dishes.length})
        </h4>
        {dishes.length === 0 ? (
          <StatePanel icon={Bookmark} title="No saved dishes yet" text="Bookmark dishes on any menu to find them fast." compact />
        ) : (
          dishes.map((item) => {
            const vendor = approvedVendors.find((entry) => entry.id === item.vendorId);
            return (
              <div key={item.id} className={rowClass}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                    <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} variant="thumb" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-[var(--chop-text)] truncate">{item.name}</p>
                    <p className="text-[11px] text-[var(--chop-muted)] truncate">
                      <span className="text-[var(--chop-accent)] font-semibold">{formatNaira(item.price)}</span>
                      {vendor ? ` · ${vendor.businessName}` : ''}
                      {!item.isAvailable ? ' · Sold out' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {vendor && (
                    <button type="button" onClick={() => open(vendor.id)} className={openClass}>
                      View
                    </button>
                  )}
                  <button type="button" onClick={() => toggleSavedMenuItem(item.id)} className="p-1 text-[var(--chop-muted)] hover:text-red-500" aria-label={`Remove ${item.name}`}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
};
