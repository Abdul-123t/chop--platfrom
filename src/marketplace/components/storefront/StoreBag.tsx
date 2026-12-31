import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { formatNaira } from '../../lib/constants';
import type { CartItem, Vendor } from '../../types';

interface Props {
  vendor: Vendor;
  items: CartItem[];
  onRemove: (cartItemId: string) => void;
  onQuantity: (cartItemId: string, delta: number) => void;
  onCheckout: () => void;
}

export const StoreBag: React.FC<Props> = ({ vendor, items, onRemove, onQuantity, onCheckout }) => {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.itemTotal, 0);
  return (
    <aside className="hidden lg:flex lg:col-span-4 flex-col bg-[var(--chop-card)] border-l border-[var(--chop-border)] min-h-0">
      <div className="p-4 border-b border-[var(--chop-border)] flex items-center justify-between">
        <span className="flex items-center gap-2 font-display font-bold text-sm text-[var(--chop-text)]">
          <ShoppingBag className="w-4 h-4 text-[#C45B3A]" />
          Your Order Bag
        </span>
        <span className="text-xs font-semibold text-[var(--chop-muted)]">
          {count} item{count !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {items.length === 0 ? (
          <div className="text-center py-12 px-3 space-y-2 text-xs text-[var(--chop-muted)]">
            <ShoppingBag className="w-7 h-7 mx-auto opacity-40" />
            <p className="font-semibold text-[var(--chop-text)]">Your bag is empty</p>
            <p>Pick dishes from {vendor.businessName} to see your total.</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.cartItemId} className="p-3 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] space-y-1.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="font-display font-bold text-[var(--chop-text)] leading-snug">{item.name}</span>
                <button type="button" onClick={() => onRemove(item.cartItemId)} aria-label={`Remove ${item.name}`} className="text-[var(--chop-muted)] hover:text-red-500 p-0.5 shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {item.selectedOptions.length > 0 && (
                <p className="text-[11px] text-[var(--chop-muted)]">{item.selectedOptions.map((option) => option.choiceName).join(', ')}</p>
              )}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1 bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-lg p-0.5">
                  <button type="button" onClick={() => onQuantity(item.cartItemId, -1)} aria-label={`Decrease ${item.name}`} className="w-7 h-7 inline-flex items-center justify-center hover:bg-[var(--chop-surface)] rounded">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-1.5 font-bold text-[var(--chop-text)] tabular-nums">{item.quantity}</span>
                  <button type="button" onClick={() => onQuantity(item.cartItemId, 1)} aria-label={`Increase ${item.name}`} className="w-7 h-7 inline-flex items-center justify-center hover:bg-[var(--chop-surface)] rounded">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <span className="font-display font-bold text-[var(--chop-text)] tabular-nums">{formatNaira(item.itemTotal)}</span>
              </div>
            </div>
          ))
        )}
      </div>
      {items.length > 0 && (
        <div className="p-4 border-t border-[var(--chop-border)] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--chop-muted)]">Items Subtotal</span>
            <span className="font-display font-bold text-base text-[var(--chop-text)] tabular-nums">{formatNaira(subtotal)}</span>
          </div>
          <button
            type="button"
            onClick={onCheckout}
            className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            Proceed to Checkout
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
};

export const MobileBagStrip: React.FC<{ items: CartItem[]; onCheckout: () => void }> = ({ items, onCheckout }) => {
  if (items.length === 0) return null;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.itemTotal, 0);
  return (
    <div className="lg:hidden p-3 bg-[var(--chop-card)] border-t border-[var(--chop-border)] shrink-0">
      <button
        type="button"
        onClick={onCheckout}
        className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold active:scale-[0.99] transition-all flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] focus-visible:ring-offset-2"
      >
        <span>
          View Order Bag ({count} item{count !== 1 ? 's' : ''})
        </span>
        <span className="flex items-center gap-1.5 font-display font-bold tabular-nums">
          {formatNaira(subtotal)}
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
};
