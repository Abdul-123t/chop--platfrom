import { useCallback } from 'react';
import { marketplaceApi } from '../../api/client';
import { toOrder } from '../../api/orderMapper';
import type { useCustomerOrders } from '../../api/useCustomerOrders';
import type { CartItem, MenuItem, Order, Vendor } from '../../types';
import { buildOrderRequest, type CheckoutInput } from './buildOrderRequest';
import { rebuildOptions } from './rebuildOptions';
import type { useCart } from './useCart';

interface Options {
  cart: ReturnType<typeof useCart>;
  orders: ReturnType<typeof useCustomerOrders>;
  token: string | null;
  vendors: Vendor[];
  menuItems: MenuItem[];
  orderingPaused: boolean;
  onPlaced: (order: Order) => void;
  onReorder: () => void;
}

export function useOrderActions({ cart, orders, token, vendors, menuItems, orderingPaused, onPlaced, onReorder }: Options) {
  const payForOrder = useCallback(async (orderId: string) => {
    const { checkoutUrl } = await marketplaceApi.startPayment(orderId);
    window.location.assign(checkoutUrl);
  }, []);

  const placeOrder = useCallback(
    async (input: CheckoutInput): Promise<Order> => {
      if (orderingPaused) throw new Error('Ordering on CHOP is paused for a moment. Please try again soon.');
      const first = cart.cart[0];
      if (!first) throw new Error('Your cart is empty.');
      const result = await marketplaceApi.placeOrder(first.vendorId, buildOrderRequest(cart.cart, input), token ?? undefined);
      if (!result.order) throw new Error('Could not place your order. Please try again.');
      const dto = { ...result.order, customerPhone: input.customerPhone };
      orders.upsert(dto);
      cart.clear();
      const placed = toOrder(dto);
      if (input.paymentMethod === 'online') {
        try {
          await payForOrder(placed.id);
          return placed;
        } catch {
          onPlaced(placed);
          return placed;
        }
      }
      onPlaced(placed);
      return placed;
    },
    [cart, orders, token, orderingPaused, payForOrder, onPlaced]
  );

  const cancelOrder = useCallback((orderId: string, reason: string) => orders.cancel(orderId, reason), [orders]);

  const reorderPastOrder = useCallback(
    (order: Order): { success: boolean; message?: string } => {
      const vendor = vendors.find((entry) => entry.id === order.vendorId);
      if (!vendor) return { success: false, message: `${order.vendorName} is not on CHOP right now.` };
      if (!vendor.isOpen || vendor.isPaused) return { success: false, message: `${vendor.businessName} is not taking orders right now.` };
      const items: CartItem[] = order.items.flatMap((line) => {
        const item = menuItems.find((entry) => entry.id === line.menuItemId && entry.isAvailable);
        if (!item) return [];
        const selectedOptions = rebuildOptions(item, line.options);
        if (!selectedOptions) return [];
        const unit = item.price + selectedOptions.reduce((sum, option) => sum + option.priceDelta, 0);
        return [
          {
            cartItemId: `re_${item.id}_${Date.now()}`,
            menuItemId: item.id,
            vendorId: vendor.id,
            vendorName: vendor.businessName,
            name: item.name,
            imageUrl: item.imageUrl,
            imageAlt: item.imageAlt,
            unitPrice: item.price,
            quantity: line.quantity,
            selectedOptions,
            itemTotal: unit * line.quantity,
          },
        ];
      });
      if (items.length === 0) {
        return { success: false, message: 'These dishes need fresh choices or are sold out. Open the store to order again.' };
      }
      cart.setCart(items);
      onReorder();
      const skipped = order.items.length - items.length;
      return skipped > 0
        ? { success: true, message: `${skipped} item${skipped > 1 ? 's' : ''} need fresh choices. Add them from the store.` }
        : { success: true };
    },
    [vendors, menuItems, cart, onReorder]
  );

  return { placeOrder, cancelOrder, payForOrder, reorderPastOrder };
}
