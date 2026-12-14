import type { DetailRow } from '../../components/DetailList';
import type { AdminOrder } from '../../model/orders';
import { CopyRow } from '../../shared/CopyRow';
import { whatsappLink } from '../../utils/contact';
import { formatDateTime } from '../../utils/format';
import { PAYMENT_METHOD } from './orderMeta';

const link = 'text-[#E8772E] hover:underline';

export function customerRows(order: AdminOrder): DetailRow[] {
  return [
    ['Customer', order.customerName],
    [
      'Phone',
      <span key="phone" className="inline-flex flex-wrap gap-x-2">
        <a href={`tel:${order.customerPhone}`} className={link}>
          {order.customerPhone}
        </a>
        <a href={whatsappLink(order.customerPhone)} target="_blank" rel="noreferrer" className={link}>
          WhatsApp
        </a>
      </span>,
    ],
    ['Email', order.customerEmail ? <CopyRow key="email" value={order.customerEmail} /> : ''],
    ['Account', order.customerId ? 'Linked to a customer account' : 'Guest order'],
    ['Fulfilment', order.fulfilment === 'DELIVERY' ? 'Delivery' : 'Pickup'],
    ['Address', order.address],
    ['Note', order.note],
  ];
}

export function orderMetaRows(order: AdminOrder): DetailRow[] {
  return [
    ['Vendor', order.vendor.businessName],
    ['Vendor phone', order.vendor.phone],
    ['Payment', PAYMENT_METHOD[order.paymentMethod]],
    ['Placed', formatDateTime(order.createdAt)],
    ['Accepted', order.acceptedAt ? formatDateTime(order.acceptedAt) : ''],
    ['Paid', order.paidAt ? formatDateTime(order.paidAt) : ''],
    ['Closed', order.closedAt ? formatDateTime(order.closedAt) : ''],
    ['Reason', order.reason],
    ['Payout', order.payoutId ? 'Included in a payout' : ''],
  ];
}
