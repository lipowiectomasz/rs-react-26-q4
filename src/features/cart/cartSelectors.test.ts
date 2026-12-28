import { describe, expect, it } from 'vitest';
import { makeStore } from '../../app/store.ts';
import { productsApi } from '../products/productsApi.ts';
import type { Product } from '../products/types.ts';
import { selectCartTotal, selectItemCount, selectQuantityById } from './cartSelectors.ts';

const products: Product[] = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'bag.png' },
  { id: 2, title: 'T-shirt', price: 22.3, image: 'shirt.png' },
];

function storeWithCart(items: { productId: number; quantity: number }[]) {
  return makeStore({ cart: { items } });
}

async function withProducts(store: ReturnType<typeof makeStore>) {
  await store.dispatch(productsApi.util.upsertQueryData('getProducts', undefined, products));
}

describe('selectItemCount', () => {
  it('sums the quantities', () => {
    const store = storeWithCart([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
    expect(selectItemCount(store.getState())).toBe(3);
  });

  it('is 0 for an empty cart', () => {
    expect(selectItemCount(makeStore().getState())).toBe(0);
  });
});

describe('selectQuantityById', () => {
  it('returns the quantity of one product, or 0', () => {
    const state = storeWithCart([{ productId: 1, quantity: 2 }]).getState();
    expect(selectQuantityById(state, 1)).toBe(2);
    expect(selectQuantityById(state, 2)).toBe(0);
  });
});

describe('selectCartTotal', () => {
  it('is null while products are not in the cache', () => {
    const store = storeWithCart([{ productId: 1, quantity: 1 }]);
    expect(selectCartTotal(store.getState())).toBeNull();
  });

  it('adds price times quantity, rounded to cents', async () => {
    const store = storeWithCart([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
    ]);
    await withProducts(store);
    expect(selectCartTotal(store.getState())).toEqual({ amount: 286.8, missingIds: [] });
  });

  it('leaves out products that no longer exist and reports them', async () => {
    const store = storeWithCart([
      { productId: 1, quantity: 1 },
      { productId: 3, quantity: 2 },
    ]);
    await withProducts(store);
    expect(selectCartTotal(store.getState())).toEqual({ amount: 109.95, missingIds: [3] });
  });
});
