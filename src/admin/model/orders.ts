export type OrderStatus =
  | 'AWAITING_PAYMENT'
  | 'PENDING'
  | 'ACCEPTED'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentMethod = 'PAY_ON_DELIVERY' | 'ONLINE';

export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type OrderStatusFilter = 'all' | 'active' | 'refund_due' | OrderStatus;

export interface OrderLine {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
  options: Array<{ option: string; choices: string[] }>;
}

export interface AdminOrder {
  id: string;
  code: string;
  status: OrderStatus;
  fulfilment: 'DELIVERY' | 'PICKUP';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerId: string;
  address: string;
  note: string;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  reason: string;
  createdAt: string;
  acceptedAt: string;
  paidAt: string;
  closedAt: string;
  payoutId: string;
  vendorId: string;
  vendor: { slug: string; businessName: string; phone: string };
}

export interface OrderFilters {
  status: OrderStatusFilter;
  q: string;
  vendorId: string;
}

export type OrderAction = { action: 'cancel'; reason: string } | { action: 'refund'; note?: string };
