import { Badge } from '../../../components/ui/Badge';
import type { AdminOrder } from '../../model/orders';
import { ORDER_STATUS, PAYMENT_STATUS } from './orderMeta';

export function OrderStatusBadge({ order }: { order: AdminOrder }) {
  const meta = ORDER_STATUS[order.status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function PaymentBadge({ order }: { order: AdminOrder }) {
  const meta = PAYMENT_STATUS[order.paymentStatus];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
