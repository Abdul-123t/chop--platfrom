import React, { useEffect } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../lib/store';
import { CartLineItem } from './CartLineItem';
import { CheckoutForm } from './CheckoutForm';

export const CartDrawer: React.FC = () => {
  const { cart, isCartDrawerOpen, setIsCartDrawerOpen, removeFromCart, updateCartQuantity, clearCart, openCategoriesBrowser } = useStore();

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Your cart"
      onClick={(event) => event.target === event.currentTarget && setIsCartDrawerOpen(false)}
    >
      <div className="w-full sm:max-w-lg bg-[var(--chop-bg)] h-full shadow-2xl flex flex-col border-l border-[var(--chop-border)] overflow-hidden animate-in slide-in-from-right duration-250">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--chop-border)] bg-[var(--chop-card)]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[var(--chop-accent)]" />
            <span className="font-display font-extrabold text-lg text-[var(--chop-text)]">Your Cart</span>
            <span className="text-xs text-[var(--chop-muted)]">({count} {count === 1 ? 'item' : 'items'})</span>
          </div>
          <button type="button" aria-label="Close cart drawer" onClick={() => setIsCartDrawerOpen(false)} className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-14 h-14 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-center justify-center mx-auto text-[var(--chop-muted)]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-base font-semibold text-[var(--chop-text)]">Your cart is empty</p>
              <p className="text-xs text-[var(--chop-muted)] max-w-xs mx-auto">Explore food categories and kitchens to start building your meal.</p>
              <button
                type="button"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  openCategoriesBrowser();
                }}
                className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold"
              >
                Browse food
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--chop-muted)]">Kitchen: {cart[0]?.vendorName}</span>
                  <button type="button" onClick={clearCart} className="text-xs text-[var(--chop-muted)] hover:text-red-500">
                    Clear All
                  </button>
                </div>
                {cart.map((item) => (
                  <CartLineItem
                    key={item.cartItemId}
                    item={item}
                    onRemove={() => removeFromCart(item.cartItemId)}
                    onQuantity={(delta) => updateCartQuantity(item.cartItemId, delta)}
                  />
                ))}
              </div>
              <CheckoutForm />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
