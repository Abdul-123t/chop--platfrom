import type { Order, OrderStatus, PaymentMethod, PaymentStatus } from '../types';
import type { BackendOrderStatus, BackendPaymentStatus, OrderDto } from './types';

const STATUS: Record<BackendOrderStatus, OrderStatus> = {
  AWAITING_PAYMENT: 'awaiting_payment',
  PENDING: 'pending_acceptance',
  ACCEPTED: 'preparing',
  READY: 'ready_for_pickup',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  COMPLETED: 'completed',
  REJECTED: 'cancelled',
  CANCELLED: 'cancelled',
};

const PAYMENT_STATUS: Record<BackendPaymentStatus, PaymentStatus> = {
  UNPAID: 'unpaid',
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

export function toOrder(dto: OrderDto): Order {
  const method: PaymentMethod = dto.paymentMethod === 'ONLINE' ? 'online' : 'pay_on_delivery';
  return {
    id: dto.id,
    orderNumber: dto.code,
    customerName: dto.customerName,
    customerPhone: dto.customerPhone ?? '',
    vendorId: dto.vendor.slug,
    vendorName: dto.vendor.businessName,
    vendorPhone: dto.vendor.phone,
    vendorLogoUrl: dto.vendor.logoUrl,
    fulfillmentType: dto.fulfilment === 'DELIVERY' ? 'delivery' : 'pickup',
    deliveryAddress: dto.address ?? '',
    pickupAddress: dto.vendor.address,
    note: dto.note ?? '',
    items: dto.items.map((line) => ({
      menuItemId: line.menuItemId ?? '',
      name: line.name,
      unitPrice: line.price,
      quantity: line.quantity,
      itemTotal: line.lineTotal,
      options: line.options ?? [],
    })),
    subtotal: dto.subtotal,
    deliveryFee: dto.deliveryFee,
    serviceFee: dto.serviceFee ?? 0,
    total: dto.total,
    status: STATUS[dto.status],
    rejectionReason: dto.reason || undefined,
    paymentMethod: method,
    paymentStatus: PAYMENT_STATUS[dto.paymentStatus] ?? 'unpaid',
    paymentNote: dto.paymentNote,
    prepTimeMinutes: dto.prepTimeMinutes,
    createdAt: dto.createdAt,
    updatedAt: dto.acceptedAt || dto.createdAt,
  };
}

export function isActiveOrder(order: Order): boolean {
  return order.status !== 'completed' && order.status !== 'cancelled';
}

export function canCustomerCancel(order: Order): boolean {
  return order.status === 'pending_acceptance' || order.status === 'awaiting_payment';
}

export function needsPayment(order: Order): boolean {
  return order.status === 'awaiting_payment' && order.paymentMethod === 'online' && order.paymentStatus !== 'paid';
}
