import type { OrderStatus, OrderStatusFilter, PaymentMethod, PaymentStatus } from '../../model/orders';

type Tone = 'orange' | 'green' | 'neutral' | 'red';

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  AWAITING_PAYMENT: { label: 'Awaiting payment', tone: 'neutral' },
  PENDING: { label: 'Pending', tone: 'orange' },
  ACCEPTED: { label: 'Accepted', tone: 'orange' },
  READY: { label: 'Ready', tone: 'orange' },
  OUT_FOR_DELIVERY: { label: 'Out for delivery', tone: 'orange' },
  COMPLETED: { label: 'Completed', tone: 'green' },
  REJECTED: { label: 'Rejected', tone: 'red' },
  CANCELLED: { label: 'Cancelled', tone: 'red' },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  UNPAID: { label: 'Unpaid', tone: 'neutral' },
  PENDING: { label: 'Payment pending', tone: 'orange' },
  PAID: { label: 'Paid', tone: 'green' },
  FAILED: { label: 'Payment failed', tone: 'red' },
  REFUNDED: { label: 'Refunded', tone: 'neutral' },
};

export const PAYMENT_METHOD: Record<PaymentMethod, string> = {
  PAY_ON_DELIVERY: 'Pay on delivery',
  ONLINE: 'Online',
};

export const STATUS_FILTERS: Array<{ value: OrderStatusFilter; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'refund_due', label: 'Refund owed' },
  ...(Object.keys(ORDER_STATUS) as OrderStatus[]).map((status) => ({ value: status, label: ORDER_STATUS[status].label })),
];

const CLOSED: OrderStatus[] = ['COMPLETED', 'REJECTED', 'CANCELLED'];

export function isClosedOrder(status: OrderStatus): boolean {
  return CLOSED.includes(status);
}

export function parseStatusFilter(value: string | null): OrderStatusFilter {
  return STATUS_FILTERS.some((option) => option.value === value) ? (value as OrderStatusFilter) : 'all';
}

export function itemCount(lines: Array<{ quantity: number }>): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}
