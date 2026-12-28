import { describe, expect, it } from 'vitest';
import { addItem, cartReducer, clearCart, removeItem, setQuantity } from './cartSlice.ts';
import type { CartState } from './types.ts';

const empty: CartState = { items: [] };
const withTwo: CartState = {
  items: [
    { productId: 1, quantity: 2 },
    { productId: 2, quantity: 1 },
  ],
};

describe('cartReducer: addItem', () => {
  it('adds a new product with quantity 1', () => {
    expect(cartReducer(empty, addItem(5))).toEqual({ items: [{ productId: 5, quantity: 1 }] });
  });

  it('increases the quantity when the product is already in the cart', () => {
    const next = cartReducer(withTwo, addItem(1));
    expect(next.items[0]).toEqual({ productId: 1, quantity: 3 });
  });

  it('keeps the order items were added', () => {
    const next = cartReducer(withTwo, addItem(9));
    expect(next.items.map((item) => item.productId)).toEqual([1, 2, 9]);
  });
});

describe('cartReducer: removeItem', () => {
  it('removes a product', () => {
    expect(cartReducer(withTwo, removeItem(1))).toEqual({
      items: [{ productId: 2, quantity: 1 }],
    });
  });
});

describe('cartReducer: setQuantity', () => {
  it('sets a new quantity', () => {
    const next = cartReducer(withTwo, setQuantity({ productId: 2, quantity: 4 }));
    expect(next.items[1]).toEqual({ productId: 2, quantity: 4 });
  });

  it('removes the item when quantity is set to 0 or less', () => {
    expect(cartReducer(withTwo, setQuantity({ productId: 1, quantity: 0 })).items).toHaveLength(1);
    expect(cartReducer(withTwo, setQuantity({ productId: 1, quantity: -3 })).items).toHaveLength(1);
  });

  it('rounds a fractional quantity down', () => {
    const next = cartReducer(withTwo, setQuantity({ productId: 2, quantity: 2.7 }));
    expect(next.items[1]?.quantity).toBe(2);
  });

  it('ignores a product that is not in the cart', () => {
    expect(cartReducer(withTwo, setQuantity({ productId: 99, quantity: 3 }))).toEqual(withTwo);
  });

  it('ignores a quantity that is not a finite number', () => {
    expect(cartReducer(withTwo, setQuantity({ productId: 1, quantity: Number.NaN }))).toEqual(
      withTwo,
    );
    expect(cartReducer(withTwo, setQuantity({ productId: 1, quantity: Infinity }))).toEqual(
      withTwo,
    );
  });
});

describe('cartReducer: immutability and clearing', () => {
  it('does not change the previous state', () => {
    cartReducer(withTwo, addItem(1));
    expect(withTwo.items[0]).toEqual({ productId: 1, quantity: 2 });
  });

  it('clears the cart', () => {
    expect(cartReducer(withTwo, clearCart())).toEqual(empty);
  });
});
