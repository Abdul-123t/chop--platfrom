import React from 'react';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import type { Vendor } from '../../types';

export const StorePolicyStrip: React.FC<{ vendor: Vendor }> = ({ vendor }) => {
  if (!vendor.deliveryAvailable && !vendor.pickupAvailable) return null;
  return (
    <div className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs space-y-1">
      {vendor.deliveryAvailable && (
        <p className="text-[var(--chop-text-body)]">
          <strong className="text-[var(--chop-text)]">Vendor Delivery:</strong>{' '}
          {vendor.vendorDeliveryFee ? `${formatNaira(vendor.vendorDeliveryFee)} delivery fee` : 'Free delivery'}
          {vendor.deliveryAreas && vendor.deliveryAreas.length > 0
            ? ` · Serves ${vendor.deliveryAreas.map((area) => SERVICE_LOCATIONS[area].name).join(' & ')}`
            : ''}
          {vendor.deliveryConditions ? ` · ${vendor.deliveryConditions}` : ''}
        </p>
      )}
      {vendor.pickupAvailable && (
        <p className="text-[var(--chop-text-body)]">
          <strong className="text-[var(--chop-text)]">Customer Pickup:</strong>{' '}
          {vendor.pickupInstructions || (vendor.address ? `Collect from ${vendor.address}.` : 'Collect from the kitchen.')}
        </p>
      )}
      {vendor.minimumOrder > 0 && (
        <p className="text-[var(--chop-muted)]">Minimum order {formatNaira(vendor.minimumOrder)} · Ready in about {vendor.preparationMinutes} mins</p>
      )}
    </div>
  );
};
