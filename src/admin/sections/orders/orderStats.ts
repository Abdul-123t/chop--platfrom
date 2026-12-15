import type { AdminOrder } from '../../model/orders';
import { isClosedOrder } from './orderMeta';

export interface OrderStats {
  count: number;
  open: number;
  completedSales: number;
  serviceFees: number;
  averageCompleted: number;
}

export function orderStats(orders: AdminOrder[]): OrderStats {
  const completed = orders.filter((order) => order.status === 'COMPLETED');
  const completedSales = completed.reduce((sum, order) => sum + order.total, 0);
  return {
    count: orders.length,
    open: orders.filter((order) => !isClosedOrder(order.status)).length,
    completedSales,
    serviceFees: completed.reduce((sum, order) => sum + order.serviceFee, 0),
    averageCompleted: completed.length > 0 ? completedSales / completed.length : 0,
  };
}
