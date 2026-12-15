import React, { useState } from 'react';
import { CreditCard, Wallet } from 'lucide-react';
import { needsPayment } from '../../api/orderMapper';
import { useStore } from '../../lib/store';
import type { Order } from '../../types';
import { errorBox, primaryButton } from '../common/styles';
import { paymentLabel } from './orderSteps';

export const OrderPaymentPanel: React.FC<{ order: Order }> = ({ order }) => {
  const { payForOrder, config } = useStore();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const online = order.paymentMethod === 'online';
  const Icon = online ? CreditCard : Wallet;

  const pay = async () => {
    setPaying(true);
    setError('');
    try {
      await payForOrder(order.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not start payment.');
      setPaying(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-semibold text-[var(--chop-text)]">
          <Icon className="w-4 h-4 text-[var(--chop-accent)]" />
          {online ? 'Pay online' : 'Pay on delivery / collection'}
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            order.paymentStatus === 'paid'
              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
              : order.paymentStatus === 'failed'
                ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300'
                : 'bg-[var(--chop-surface)] text-[var(--chop-text)]'
          }`}
        >
          {order.paymentStatus === 'unpaid' ? 'Unpaid' : paymentLabel(order)}
        </span>
      </div>
      {!online && order.paymentNote && order.status !== 'cancelled' && <p className="text-[11px] text-[var(--chop-muted)]">Vendor note: {order.paymentNote}</p>}
      {!online && !order.paymentNote && order.status !== 'cancelled' && (
        <p className="text-[11px] text-[var(--chop-muted)]">Pay cash or transfer when the kitchen confirms your order.</p>
      )}
      {needsPayment(order) && (
        <>
          {error && <div className={errorBox}>{error}</div>}
          {config.onlinePayment ? (
            <button type="button" onClick={pay} disabled={paying} className={`${primaryButton} w-full`}>
              {paying ? 'Opening secure checkout…' : 'Pay now'}
            </button>
          ) : (
            <p className="text-[11px] text-[var(--chop-muted)]">Online payment is unavailable right now. Cancel and reorder with pay on delivery.</p>
          )}
        </>
      )}
    </div>
  );
};
