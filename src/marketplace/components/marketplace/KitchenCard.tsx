import React from 'react';
import { ArrowRight, Clock, Heart, MapPin } from 'lucide-react';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import { getVendorMenuCategories, isVendorOrderable } from '../../lib/taxonomy';
import type { MenuItem, Vendor } from '../../types';
import { DishImage } from '../common/DishImage';
import { VerifiedVendorBadge } from '../common/VerifiedVendorBadge';
import { RatingBadge } from '../storefront/RatingBadge';

interface Props {
  vendor: Vendor;
  menu: MenuItem[];
  favourite: boolean;
  onOpen: () => void;
}

export const KitchenCard: React.FC<Props> = ({ vendor, menu, favourite, onOpen }) => {
  const orderable = isVendorOrderable(vendor, menu);
  const categories = getVendorMenuCategories(vendor.id, menu);
  return (
    <article className="rounded-3xl bg-[var(--chop-bg)] border border-[var(--chop-border)] overflow-hidden flex flex-col justify-between hover:border-[#C45B3A]/50 transition-all group">
      <button type="button" onClick={onOpen} className="text-left" aria-label={`Open ${vendor.businessName}`}>
        {vendor.coverUrl && (
          <div className="aspect-[16/8] w-full bg-[var(--chop-surface)] border-b border-[var(--chop-border)] overflow-hidden">
            <DishImage src={vendor.coverUrl} alt={`${vendor.businessName} storefront`} variant="card" />
          </div>
        )}
        <div className="p-4">
          <div className="flex justify-between items-start gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]">
                {SERVICE_LOCATIONS[vendor.locationArea].name}
              </span>
              <h3 className="font-display font-bold text-base text-[var(--chop-text)] mt-1.5 group-hover:text-[#C45B3A] transition-colors flex items-center gap-1.5 min-w-0">
                <span className="truncate">{vendor.businessName}</span>
                <VerifiedVendorBadge vendor={vendor} size="sm" />
                {favourite && <Heart className="w-3.5 h-3.5 fill-[#C45B3A] text-[#C45B3A] shrink-0" aria-label="Saved" />}
              </h3>
            </div>
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                orderable ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
              }`}
            >
              {orderable ? 'Open' : !vendor.isOpen ? 'Closed' : 'Paused'}
            </span>
          </div>
          {vendor.description && <p className="text-xs text-[var(--chop-muted)] mt-1.5 line-clamp-2">{vendor.description}</p>}
          {categories.length > 0 && <p className="text-[11px] text-[var(--chop-muted)] mt-1.5 truncate">Menu: {categories.map((c) => c.name).join(' · ')}</p>}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-[var(--chop-muted)]">
            <RatingBadge rating={vendor.rating} count={vendor.reviewsCount} className="text-[var(--chop-text)]" />
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {vendor.openingHours}
            </span>
            {vendor.address && (
              <span className="flex items-center gap-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#C45B3A] shrink-0" />
                <span className="truncate">{vendor.address}</span>
              </span>
            )}
          </div>
        </div>
      </button>
      <div className="px-4 pb-4 pt-3 border-t border-[var(--chop-border)] flex justify-between items-center gap-2">
        <span className="text-[11px] font-semibold text-[var(--chop-text)] truncate">
          {vendor.deliveryAvailable
            ? `Delivery ${vendor.vendorDeliveryFee ? formatNaira(vendor.vendorDeliveryFee) : 'free'}${vendor.pickupAvailable ? ' · Pickup' : ''}`
            : 'Customer Pickup'}
        </span>
        <button
          type="button"
          onClick={onOpen}
          className="py-1.5 px-3.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 flex items-center gap-1 shrink-0"
        >
          {orderable ? 'View Menu' : 'View Store'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
};
