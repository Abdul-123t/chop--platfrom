import React from 'react';
import type { Order } from '../../types';
import { OrderCancelPanel } from './OrderCancelPanel';
import { OrderItemsSummary } from './OrderItemsSummary';
import { OrderPaymentPanel } from './OrderPaymentPanel';
import { OrderStatusBanner } from './OrderStatusBanner';
import { OrderStepper } from './OrderStepper';
import { ReportIssueForm } from './ReportIssueForm';

export const OrderTrackerBody: React.FC<{ order: Order; onChange: (order: Order) => void }> = ({ order, onChange }) => (
  <div className="space-y-3">
    <OrderStatusBanner order={order} />
    <OrderPaymentPanel order={order} />
    <OrderStepper order={order} />
    <OrderCancelPanel order={order} onChange={onChange} />
    <OrderItemsSummary order={order} />
    {order.status !== 'awaiting_payment' && <ReportIssueForm order={order} />}
  </div>
);
