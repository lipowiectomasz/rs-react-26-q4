import type { CartItem, CartState } from './types.ts';

export const CART_STORAGE_KEY = 'mini-shop:cart';
const EMPTY: CartState = { items: [] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCartItem(value: unknown): value is CartItem {
  return (
    isRecord(value) &&
    Number.isInteger(value.productId) &&
    typeof value.productId === 'number' &&
    value.productId >= 1 &&
    Number.isInteger(value.quantity) &&
    typeof value.quantity === 'number' &&
    value.quantity >= 1
  );
}

export function parseCart(raw: unknown): CartState {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return EMPTY;
  const seen = new Set<number>();
  const items = raw.items.filter((item): item is CartItem => {
    if (!isCartItem(item) || seen.has(item.productId)) return false;
    seen.add(item.productId);
    return true;
  });
  return { items };
}

export function loadCart(): CartState {
  try {
    const text = localStorage.getItem(CART_STORAGE_KEY);
    if (text === null) return EMPTY;
    return parseCart(JSON.parse(text));
  } catch {
    return EMPTY;
  }
}

export function saveCart(cart: CartState): boolean {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return true;
  } catch {
    return false;
  }
}
