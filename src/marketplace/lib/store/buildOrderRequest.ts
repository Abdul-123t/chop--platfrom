import { deliveryAddressText } from '../../api/accountMappers';
import type { OrderRequest } from '../../api/types';
import type { CartItem, LocationArea } from '../../types';

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfillmentType: 'delivery' | 'pickup';
  locationArea: LocationArea;
  deliveryDetails?: { street: string; hostelOrBuilding?: string; landmark: string; directions?: string };
  note?: string;
  paymentMethod: 'pay_on_delivery' | 'online';
}

function lineOptions(item: CartItem): Array<{ optionId: string; choiceIds: string[] }> {
  const grouped = new Map<string, string[]>();
  for (const option of item.selectedOptions) {
    grouped.set(option.optionId, [...(grouped.get(option.optionId) ?? []), option.choiceId]);
  }
  return [...grouped.entries()].map(([optionId, choiceIds]) => ({ optionId, choiceIds }));
}

function noteFor(cart: CartItem[], note: string | undefined): string {
  const instructions = cart
    .filter((item) => item.specialInstructions?.trim())
    .map((item) => `${item.name}: ${item.specialInstructions?.trim()}`);
  return [note?.trim(), ...instructions].filter(Boolean).join('; ').slice(0, 300);
}

export function buildOrderRequest(cart: CartItem[], input: CheckoutInput): OrderRequest {
  const delivery = input.fulfillmentType === 'delivery';
  return {
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerEmail: input.customerEmail,
    fulfilment: delivery ? 'DELIVERY' : 'PICKUP',
    address: delivery && input.deliveryDetails ? deliveryAddressText(input.deliveryDetails) : '',
    note: noteFor(cart, input.note),
    ...(delivery ? { deliveryArea: input.locationArea } : {}),
    paymentMethod: input.paymentMethod === 'online' ? 'ONLINE' : 'PAY_ON_DELIVERY',
    items: cart.map((item) => ({ itemId: item.menuItemId, quantity: item.quantity, options: lineOptions(item) })),
  };
}
