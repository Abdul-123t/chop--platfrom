import React from 'react';
import { Clock } from 'lucide-react';
import type { MenuItem, Vendor } from '../../types';
import { getVendorSlug, isVendorOrderable } from '../../lib/taxonomy';
import { DishImage } from '../common/DishImage';
import { VerifiedVendorBadge } from '../common/VerifiedVendorBadge';

interface HubKitchenCardProps {
  vendor: Vendor;
  vendorMenu: MenuItem[];
  onOpen: (vendor: Vendor) => void;
}

export const HubKitchenCard: React.FC<HubKitchenCardProps> = ({ vendor, vendorMenu, onOpen }) => {
  const orderable = isVendorOrderable(vendor, vendorMenu);
  const dishCount = vendorMenu.filter((item) => item.isAvailable).length;
  return (
    <a
      href={`/v/${encodeURIComponent(getVendorSlug(vendor))}`}
      onClick={(e) => {
        e.preventDefault();
        onOpen(vendor);
      }}
      className="group rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] overflow-hidden hover:border-[#C45B3A]/60 transition-colors flex flex-col justify-between"
    >
      <div className="h-36 bg-[var(--chop-surface)]">
        <DishImage
          src={vendor.coverUrl || vendor.logoUrl}
          alt={vendor.businessName}
          label={vendor.businessName}
          subtitle={vendor.vendorType || 'Verified Kitchen'}
        />
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-base text-[var(--chop-text)] group-hover:text-[#C45B3A] transition-colors min-w-0 break-words inline-flex items-center gap-1.5">
            <span className="min-w-0 break-words">{vendor.businessName}</span>
            <VerifiedVendorBadge vendor={vendor} size="sm" />
          </h3>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              orderable
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-[var(--chop-surface)] text-[var(--chop-muted)]'
            }`}
          >
            {orderable ? 'Open' : 'Paused / Closed'}
          </span>
        </div>
        {vendor.description && <p className="text-xs text-[var(--chop-muted)] line-clamp-2">{vendor.description}</p>}
        <div className="pt-2 border-t border-[var(--chop-border)] flex items-center justify-between gap-2 text-[11px] text-[var(--chop-muted)]">
          <span className="inline-flex items-center gap-1 min-w-0">
            <Clock className="w-3 h-3 text-[#C45B3A] shrink-0" aria-hidden="true" />
            <span className="truncate">{vendor.openingHours || 'Hours not listed'}</span>
          </span>
          <span className="shrink-0">
            {dishCount} {dishCount === 1 ? 'dish' : 'dishes'}
          </span>
        </div>
      </div>
    </a>
  );
};
