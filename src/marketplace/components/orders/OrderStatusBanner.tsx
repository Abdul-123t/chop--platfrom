import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, CreditCard } from 'lucide-react';
import type { Order } from '../../types';
import { stepsFor } from './orderSteps';

export const OrderStatusBanner: React.FC<{ order: Order }> = ({ order }) => {
  const steps = stepsFor(order);
  const step = steps.find((entry) => entry.key === order.status);
  const cancelled = order.status === 'cancelled';
  const awaiting = order.status === 'awaiting_payment';
  const done = order.status === 'completed';
  const Icon = cancelled ? AlertTriangle : awaiting ? CreditCard : done ? CheckCircle2 : Clock;
  const title = cancelled ? 'Order Cancelled' : awaiting ? 'Waiting for payment' : (step?.label ?? 'Active');
  const text = cancelled
    ? order.rejectionReason || 'This order was cancelled.'
    : awaiting
      ? 'Finish paying online so the kitchen receives your order.'
      : step?.description;

  return (
    <div
      className={`p-4 rounded-2xl border ${
        cancelled
          ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60 text-red-900 dark:text-red-200'
          : 'bg-[var(--chop-card)] border-[var(--chop-border)] text-[var(--chop-text)]'
      }`}
    >
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-5 h-5 ${cancelled ? 'text-red-500' : done ? 'text-emerald-600' : 'text-[var(--chop-accent)]'}`} />
        <h4 className="font-display font-bold text-base">{title}</h4>
      </div>
      <p className="text-xs text-[var(--chop-muted)]">{text}</p>
      {!cancelled && !awaiting && order.prepTimeMinutes && order.status === 'preparing' ? (
        <p className="text-[11px] text-[var(--chop-muted)] mt-1">Kitchen estimate: about {order.prepTimeMinutes} mins.</p>
      ) : null}
    </div>
  );
};
