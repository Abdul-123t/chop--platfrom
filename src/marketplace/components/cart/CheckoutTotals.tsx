import React from 'react';
import { formatNaira } from '../../lib/constants';

interface Props {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  delivery: boolean;
}

export const CheckoutTotals: React.FC<Props> = ({ subtotal, deliveryFee, serviceFee, delivery }) => (
  <div className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1.5 text-xs">
    <div className="flex justify-between text-[var(--chop-muted)]">
      <span>Items Subtotal</span>
      <span>{formatNaira(subtotal)}</span>
    </div>
    <div className="flex justify-between text-[var(--chop-muted)]">
      <span>{delivery ? 'Vendor Delivery Fee' : 'Customer Pickup'}</span>
      <span>{formatNaira(delivery ? deliveryFee : 0)}</span>
    </div>
    {serviceFee > 0 && (
      <div className="flex justify-between text-[var(--chop-muted)]">
        <span>Service fee</span>
        <span>{formatNaira(serviceFee)}</span>
      </div>
    )}
    <div className="flex justify-between font-display font-bold text-base text-[var(--chop-text)] pt-2 border-t border-[var(--chop-border)]">
      <span>Total Payable</span>
      <span className="text-[var(--chop-accent)]">{formatNaira(subtotal + (delivery ? deliveryFee : 0) + serviceFee)}</span>
    </div>
  </div>
);
