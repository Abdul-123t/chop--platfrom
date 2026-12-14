import type { VendorOrder } from '../types';

type Tone = 'orange' | 'green' | 'neutral' | 'red';

export interface PaymentBadge {
  label: string;
  tone: Tone;
}

export function paymentBadge(order: Pick<VendorOrder, 'paymentMethod' | 'paymentStatus'>): PaymentBadge {
  if (order.paymentStatus === 'REFUNDED') return { label: 'Refunded', tone: 'red' };
  if (order.paymentMethod === 'ONLINE') {
    if (order.paymentStatus === 'PAID') return { label: 'Paid online', tone: 'green' };
    if (order.paymentStatus === 'FAILED') return { label: 'Payment failed', tone: 'red' };
    return { label: 'Awaiting payment', tone: 'orange' };
  }
  if (order.paymentStatus === 'PAID') return { label: 'Paid on delivery', tone: 'green' };
  return { label: 'Pay on delivery', tone: 'neutral' };
}
