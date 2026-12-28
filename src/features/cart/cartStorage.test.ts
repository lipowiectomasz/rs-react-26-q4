import { afterEach, describe, expect, it, vi } from 'vitest';
import { CART_STORAGE_KEY, loadCart, parseCart, saveCart } from './cartStorage.ts';
import { makeStore } from '../../app/store.ts';
import { addItem, setQuantity } from './cartSlice.ts';

afterEach(() => {
  localStorage.clear();
});

describe('parseCart', () => {
  it('returns an empty cart for data that is not a cart', () => {
    expect(parseCart(null)).toEqual({ items: [] });
    expect(parseCart({ items: 'x' })).toEqual({ items: [] });
  });

  it('skips invalid items and duplicate ids', () => {
    const raw = {
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 0 },
        { productId: 3, quantity: 1.5 },
        { productId: 'x', quantity: 1 },
        { productId: 1, quantity: 5 },
      ],
    };
    expect(parseCart(raw)).toEqual({ items: [{ productId: 1, quantity: 2 }] });
  });
});

describe('loadCart and saveCart', () => {
  it('reads back what was saved', () => {
    saveCart({ items: [{ productId: 4, quantity: 3 }] });
    expect(loadCart()).toEqual({ items: [{ productId: 4, quantity: 3 }] });
  });

  it('returns an empty cart for broken JSON', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{oops');
    expect(loadCart()).toEqual({ items: [] });
  });

  it('returns an empty cart when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(loadCart()).toEqual({ items: [] });
  });

  it('reports a failed save', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(saveCart({ items: [] })).toBe(false);
  });
});

describe('store persistence', () => {
  it('saves the cart after a cart action when enabled', () => {
    const store = makeStore(undefined, { persistCart: true });
    store.dispatch(addItem(7));
    expect(loadCart()).toEqual({ items: [{ productId: 7, quantity: 1 }] });
  });

  it('does not touch storage by default', () => {
    const store = makeStore();
    store.dispatch(addItem(7));
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });

  it('saves after any action that changes the cart', () => {
    const store = makeStore(undefined, { persistCart: true });
    store.dispatch(addItem(7));
    store.dispatch(setQuantity({ productId: 7, quantity: 4 }));
    expect(loadCart()).toEqual({ items: [{ productId: 7, quantity: 4 }] });
  });
});
