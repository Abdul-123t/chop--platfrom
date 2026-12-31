import React from 'react';
import { Clock, Store, Truck } from 'lucide-react';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import type { Vendor } from '../../types';

export const StorePolicyStrip: React.FC<{ vendor: Vendor }> = ({ vendor }) => {
  if (!vendor.deliveryAvailable && !vendor.pickupAvailable) return null;
  return (
    <div className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
      {vendor.deliveryAvailable && (
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#C45B3A]/10 text-[#C45B3A] flex items-center justify-center shrink-0 mt-0.5">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <p className="text-[var(--chop-text-body)] leading-relaxed">
            <strong className="text-[var(--chop-text)] block font-semibold">Vendor Delivery</strong>
            {vendor.vendorDeliveryFee ? `${formatNaira(vendor.vendorDeliveryFee)} fee` : 'Free delivery'}
            {vendor.deliveryAreas && vendor.deliveryAreas.length > 0
              ? ` · ${vendor.deliveryAreas.map((area) => SERVICE_LOCATIONS[area].name).join(' & ')}`
              : ''}
            {vendor.deliveryConditions ? ` · ${vendor.deliveryConditions}` : ''}
          </p>
        </div>
      )}
      {vendor.pickupAvailable && (
        <div className="flex items-start gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--chop-surface)] text-[var(--chop-text)] flex items-center justify-center shrink-0 mt-0.5">
            <Store className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <p className="text-[var(--chop-text-body)] leading-relaxed">
            <strong className="text-[var(--chop-text)] block font-semibold">Customer Pickup</strong>
            {vendor.pickupInstructions || (vendor.address ? `Collect from ${vendor.address}.` : 'Collect from the kitchen.')}
          </p>
        </div>
      )}
      {vendor.minimumOrder > 0 && (
        <div className="sm:col-span-2 pt-2 border-t border-[var(--chop-border)]/80 flex items-center gap-1.5 text-[11px] text-[var(--chop-muted)]">
          <Clock className="w-3.5 h-3.5 text-[#C45B3A] shrink-0" aria-hidden="true" />
          <span>
            Minimum order <strong className="text-[var(--chop-text)] tabular-nums">{formatNaira(vendor.minimumOrder)}</strong> · Ready in about {vendor.preparationMinutes} mins
          </span>
        </div>
      )}
    </div>
  );
};
