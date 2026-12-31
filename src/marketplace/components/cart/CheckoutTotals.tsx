import React from 'react';
import { formatNaira } from '../../lib/constants';

interface Props {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  delivery: boolean;
}

export const CheckoutTotals: React.FC<Props> = ({ subtotal, deliveryFee, serviceFee, delivery }) => (
  <div className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2 text-xs">
    <div className="flex justify-between text-[var(--chop-muted)]">
      <span>Items Subtotal</span>
      <span className="tabular-nums">{formatNaira(subtotal)}</span>
    </div>
    <div className="flex justify-between text-[var(--chop-muted)]">
      <span>{delivery ? 'Vendor Delivery Fee' : 'Customer Pickup'}</span>
      <span className="tabular-nums">{formatNaira(delivery ? deliveryFee : 0)}</span>
    </div>
    {serviceFee > 0 && (
      <div className="flex justify-between text-[var(--chop-muted)]">
        <span>Service fee</span>
        <span className="tabular-nums">{formatNaira(serviceFee)}</span>
      </div>
    )}
    <div className="flex justify-between font-display font-bold text-base text-[var(--chop-text)] pt-2.5 border-t border-[var(--chop-border)]">
      <span>Total Payable</span>
      <span className="text-[var(--chop-accent)] tabular-nums">{formatNaira(subtotal + (delivery ? deliveryFee : 0) + serviceFee)}</span>
    </div>
  </div>
);
