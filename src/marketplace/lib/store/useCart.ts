import { useCallback, useEffect, useState } from 'react';
import type { CartItem } from '../../types';

const CART_KEY = 'chop_cart_session_v1';

function readCart(): CartItem[] {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(CART_KEY) ?? '[]') as unknown;
    return Array.isArray(parsed) ? (parsed as CartItem[]).filter((item) => Array.isArray(item.selectedOptions)) : [];
  } catch {
    return [];
  }
}

function optionsKey(item: CartItem): string {
  return item.selectedOptions
    .map((option) => `${option.optionId}:${option.choiceId}`)
    .sort()
    .join('|');
}

function unitTotal(item: CartItem): number {
  return item.unitPrice + item.selectedOptions.reduce((sum, option) => sum + option.priceDelta, 0);
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>(readCart);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      return;
    }
  }, [cart]);

  const add = useCallback((item: CartItem): boolean => {
    let replaced = false;
    setCart((current) => {
      const other = current.find((entry) => entry.vendorId !== item.vendorId);
      if (other) {
        replaced = true;
        return [item];
      }
      const index = current.findIndex(
        (entry) =>
          entry.menuItemId === item.menuItemId &&
          optionsKey(entry) === optionsKey(item) &&
          (entry.specialInstructions ?? '') === (item.specialInstructions ?? '')
      );
      if (index < 0) return [...current, item];
      const copy = [...current];
      const quantity = copy[index].quantity + item.quantity;
      copy[index] = { ...copy[index], quantity, itemTotal: unitTotal(copy[index]) * quantity };
      return copy;
    });
    return replaced;
  }, []);

  const remove = useCallback((cartItemId: string) => {
    setCart((current) => current.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const changeQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((current) =>
      current.flatMap((item) => {
        if (item.cartItemId !== cartItemId) return [item];
        const quantity = Math.min(50, item.quantity + delta);
        return quantity <= 0 ? [] : [{ ...item, quantity, itemTotal: unitTotal(item) * quantity }];
      })
    );
  }, []);

  const clear = useCallback(() => setCart([]), []);

  const subtotal = cart.reduce((sum, item) => sum + item.itemTotal, 0);

  return { cart, setCart, add, remove, changeQuantity, clear, subtotal };
}
