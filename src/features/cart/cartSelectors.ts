import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store.ts';
import { productsApi } from '../products/productsApi.ts';

const selectProductsResult = productsApi.endpoints.getProducts.select();

export function selectProductById(state: RootState, productId: number) {
  return selectProductsResult(state).data?.find((product) => product.id === productId);
}

export function selectProductsFailed(state: RootState): boolean {
  return selectProductsResult(state).isError;
}

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartProductIds = createSelector([selectCartItems], (items) =>
  items.map((item) => item.productId),
);

export const selectItemCount = createSelector([selectCartItems], (items) => {
  let count = 0;
  for (const item of items) count += item.quantity;
  return count;
});

export function selectQuantityById(state: RootState, productId: number): number {
  return state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;
}

export interface CartTotal {
  amount: number;
  missingIds: number[];
}

export const selectCartTotal = createSelector(
  [selectCartItems, selectProductsResult],
  (items, result): CartTotal | null => {
    if (!result.data) return null;
    const prices = new Map(result.data.map((product) => [product.id, product.price]));
    let amount = 0;
    const missingIds: number[] = [];
    for (const item of items) {
      const price = prices.get(item.productId);
      if (price === undefined) missingIds.push(item.productId);
      else amount += price * item.quantity;
    }
    return { amount: Math.round(amount * 100) / 100, missingIds };
  },
);
