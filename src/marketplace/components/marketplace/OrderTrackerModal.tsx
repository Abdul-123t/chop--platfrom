import React, { useEffect } from 'react';
import { ExternalLink, UserPlus, X } from 'lucide-react';
import { useStore } from '../../lib/store';
import { OrderTrackerBody } from '../orders/OrderTrackerBody';

export const OrderTrackerModal: React.FC = () => {
  const { isOrderTrackerOpen, setIsOrderTrackerOpen, activeOrderToTrack, setActiveOrderToTrack, currentUser, openSignUp, openOrderPage, reloadOrders } =
    useStore();

  const close = () => {
    setIsOrderTrackerOpen(false);
    setActiveOrderToTrack(null);
  };

  useEffect(() => {
    if (!isOrderTrackerOpen) return;
    reloadOrders();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOrderTrackerOpen(false);
        setActiveOrderToTrack(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOrderTrackerOpen, reloadOrders, setIsOrderTrackerOpen, setActiveOrderToTrack]);

  if (!isOrderTrackerOpen || !activeOrderToTrack) return null;
  const order = activeOrderToTrack;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${order.orderNumber}`}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="bg-[var(--chop-bg)] rounded-t-3xl sm:rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 border-b border-[var(--chop-border)] bg-[var(--chop-card)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
              {order.fulfillmentType === 'pickup' ? 'Customer Pickup Tracker' : 'Vendor Delivery Tracker'}
            </span>
            <h3 className="font-display font-extrabold text-lg text-[var(--chop-text)] truncate">Order #{order.orderNumber}</h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                close();
                openOrderPage(order.id);
              }}
              className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
              aria-label="Open order page"
              title="Open order page"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={close}
              className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
              aria-label="Close tracker"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
          <OrderTrackerBody order={order} onChange={setActiveOrderToTrack} />

          {!currentUser && (
            <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-[var(--chop-text)]">Create your CHOP account to save favourites and reorder faster.</p>
                <p className="text-[11px] text-[var(--chop-muted)]">Optional. Verify your email and your past orders join your account.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  close();
                  openSignUp();
                }}
                className="py-2 px-3.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold shrink-0 hover:opacity-90 inline-flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#C45B3A]" />
                Create Account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
