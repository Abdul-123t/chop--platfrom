import React from 'react';
import { MapPin, MessageCircle, Store } from 'lucide-react';
import { whatsappLink } from '../../../utils/whatsapp';
import { formatNaira } from '../../lib/constants';
import type { Order } from '../../types';

export const OrderItemsSummary: React.FC<{ order: Order }> = ({ order }) => (
  <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--chop-border)]">
      <span className="flex items-center gap-2 text-xs font-semibold text-[var(--chop-text)] min-w-0">
        <Store className="w-4 h-4 text-[var(--chop-accent)] shrink-0" />
        <span className="truncate">{order.vendorName}</span>
      </span>
      {order.vendorPhone && (
        <a
          href={whatsappLink(order.vendorPhone, `Hi ${order.vendorName}, about my CHOP order ${order.orderNumber}`)}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp vendor
        </a>
      )}
    </div>

    <ul className="space-y-2">
      {order.items.map((item, index) => (
        <li key={`${item.menuItemId}-${index}`} className="flex items-start justify-between gap-2 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-[var(--chop-text-body)] block">
              {item.quantity}x {item.name}
            </span>
            {item.options.length > 0 && (
              <p className="text-[11px] text-[var(--chop-muted)]">
                {item.options.map((option) => `${option.option}: ${option.choices.join(', ')}`).join(' · ')}
              </p>
            )}
          </div>
          <span className="font-medium text-[var(--chop-text-body)] shrink-0">{formatNaira(item.itemTotal)}</span>
        </li>
      ))}
    </ul>

    <div className="pt-2 border-t border-[var(--chop-border)] space-y-1 text-xs">
      <div className="flex justify-between text-[var(--chop-muted)]">
        <span>Items</span>
        <span>{formatNaira(order.subtotal)}</span>
      </div>
      <div className="flex justify-between text-[var(--chop-muted)]">
        <span>{order.fulfillmentType === 'pickup' ? 'Customer Pickup' : 'Vendor Delivery Fee'}</span>
        <span>{formatNaira(order.deliveryFee)}</span>
      </div>
      {order.serviceFee > 0 && (
        <div className="flex justify-between text-[var(--chop-muted)]">
          <span>Service fee</span>
          <span>{formatNaira(order.serviceFee)}</span>
        </div>
      )}
      <div className="flex justify-between font-display font-bold text-sm text-[var(--chop-text)] pt-1">
        <span>Total</span>
        <span className="text-[var(--chop-accent)]">{formatNaira(order.total)}</span>
      </div>
    </div>

    {(order.deliveryAddress || order.pickupAddress) && (
      <div className="pt-2 border-t border-[var(--chop-border)] flex items-start gap-1.5 text-xs text-[var(--chop-text-body)]">
        <MapPin className="w-3.5 h-3.5 text-[var(--chop-accent)] mt-0.5 shrink-0" />
        <p>
          <span className="font-semibold">{order.fulfillmentType === 'pickup' ? 'Pickup from: ' : 'Deliver to: '}</span>
          {order.fulfillmentType === 'pickup' ? order.pickupAddress : order.deliveryAddress}
        </p>
      </div>
    )}
    {order.note && <p className="text-[11px] italic text-[var(--chop-muted)]">Note: “{order.note}”</p>}
  </div>
);
