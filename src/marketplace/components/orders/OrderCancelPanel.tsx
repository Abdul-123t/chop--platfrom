import React, { useState } from 'react';
import { canCustomerCancel } from '../../api/orderMapper';
import { useStore } from '../../lib/store';
import type { Order } from '../../types';
import { dangerButton, errorBox, inputClass, secondaryButton } from '../common/styles';

export const OrderCancelPanel: React.FC<{ order: Order; onChange: (order: Order) => void }> = ({ order, onChange }) => {
  const { cancelOrder } = useStore();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('Changed my mind');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!canCustomerCancel(order)) return null;

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      onChange(await cancelOrder(order.id, reason.trim()));
      setOpen(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not cancel this order.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5 text-xs">
      {error && <div className={errorBox}>{error}</div>}
      {!open ? (
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-[var(--chop-text)]">Need to cancel this order?</p>
            <p className="text-[11px] text-[var(--chop-muted)]">You can cancel until the kitchen accepts it.</p>
          </div>
          <button type="button" onClick={() => setOpen(true)} className={`${dangerButton} shrink-0`}>
            Cancel Order
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block font-semibold text-[var(--chop-text)]" htmlFor={`cancel-${order.id}`}>
            Reason for cancellation
          </label>
          <input id={`cancel-${order.id}`} maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>
              Keep Order
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={busy}
              className="py-2 px-4 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
            >
              {busy ? 'Cancelling…' : 'Confirm Cancellation'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
