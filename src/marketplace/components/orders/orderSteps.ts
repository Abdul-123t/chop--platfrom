import type { Order, OrderStatus } from '../../types';

export interface OrderStep {
  key: OrderStatus;
  label: string;
  description: string;
}

const DELIVERY_STEPS: OrderStep[] = [
  { key: 'pending_acceptance', label: 'Order Sent', description: 'Waiting for kitchen confirmation' },
  { key: 'preparing', label: 'Preparing', description: 'The kitchen accepted and is cooking your meal' },
  { key: 'ready_for_pickup', label: 'Packaged & Ready', description: 'Waiting for vendor delivery dispatch' },
  { key: 'out_for_delivery', label: 'Out for Vendor Delivery', description: 'Kitchen dispatch is on the way to you' },
  { key: 'completed', label: 'Completed', description: 'Delivered to you' },
];

const PICKUP_STEPS: OrderStep[] = [
  { key: 'pending_acceptance', label: 'Order Sent', description: 'Waiting for kitchen confirmation' },
  { key: 'preparing', label: 'Preparing', description: 'The kitchen accepted and is cooking your meal' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup', description: 'Packaged and ready for you to collect' },
  { key: 'completed', label: 'Collected', description: 'Picked up by you' },
];

export function stepsFor(order: Order): OrderStep[] {
  return order.fulfillmentType === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  awaiting_payment: 'Awaiting payment',
  pending_acceptance: 'Order sent',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready',
  out_for_delivery: 'Out for delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const PAYMENT_LABEL: Record<Order['paymentStatus'], string> = {
  unpaid: 'Unpaid',
  pending: 'Payment pending',
  paid: 'Paid',
  failed: 'Payment failed',
  refunded: 'Refunded',
};

export function paymentLabel(order: Order): string {
  if (order.paymentStatus === 'paid') return order.paymentMethod === 'online' ? 'Paid online' : 'Paid';
  if (order.paymentStatus === 'unpaid' && order.paymentMethod === 'pay_on_delivery') return 'Pay on delivery';
  return PAYMENT_LABEL[order.paymentStatus];
}

export function statusTone(order: Order): string {
  if (order.status === 'cancelled') return 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300';
  if (order.status === 'completed') return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300';
  if (order.status === 'awaiting_payment') return 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300';
  return 'bg-[var(--chop-surface)] text-[var(--chop-text)]';
}
