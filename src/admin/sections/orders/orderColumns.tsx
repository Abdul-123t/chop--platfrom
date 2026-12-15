import { mutedText } from '../../../components/ui/styles';
import type { AdminOrder } from '../../model/orders';
import { CardRow } from '../../shared/CardRow';
import type { Column } from '../../shared/ResponsiveList';
import { formatDateTime } from '../../utils/format';
import { naira } from '../../utils/money';
import { OrderStatusBadge, PaymentBadge } from './OrderBadges';
import { PAYMENT_METHOD, itemCount } from './orderMeta';

export const ORDER_COLUMNS: Column<AdminOrder>[] = [
  {
    header: 'Order',
    cell: (order) => (
      <>
        <div className="font-semibold tabular-nums">{order.code}</div>
        <div className={`text-[12px] whitespace-nowrap ${mutedText}`}>{formatDateTime(order.createdAt)}</div>
      </>
    ),
  },
  {
    header: 'Customer',
    cell: (order) => (
      <>
        <div className="font-medium">{order.customerName}</div>
        <div className={`text-[12px] tabular-nums ${mutedText}`}>{order.customerPhone}</div>
      </>
    ),
  },
  { header: 'Vendor', cell: (order) => order.vendor.businessName },
  { header: 'Status', cell: (order) => <OrderStatusBadge order={order} /> },
  {
    header: 'Payment',
    cell: (order) => (
      <div className="space-y-0.5">
        <div className="text-[12px]">{PAYMENT_METHOD[order.paymentMethod]}</div>
        <PaymentBadge order={order} />
      </div>
    ),
  },
  {
    header: 'Total',
    className: 'text-right',
    cell: (order) => (
      <>
        <div className="font-semibold tabular-nums whitespace-nowrap">{naira(order.total)}</div>
        <div className={`text-[12px] whitespace-nowrap ${mutedText}`}>{itemCount(order.items)} items</div>
      </>
    ),
  },
];

export function OrderCard({ order }: { order: AdminOrder }) {
  return (
    <CardRow
      title={`${order.code} · ${order.customerName}`}
      subtitle={order.vendor.businessName}
      aside={naira(order.total)}
      badges={
        <>
          <OrderStatusBadge order={order} />
          <PaymentBadge order={order} />
        </>
      }
      meta={`${PAYMENT_METHOD[order.paymentMethod]} · ${order.fulfilment === 'DELIVERY' ? 'Delivery' : 'Pickup'} · ${formatDateTime(order.createdAt)}`}
    />
  );
}
