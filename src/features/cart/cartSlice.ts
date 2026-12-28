import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartState } from './types.ts';

const initialState: CartState = { items: [] };

function withoutProduct(items: CartItem[], productId: number): CartItem[] {
  return items.filter((entry) => entry.productId !== productId);
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<number>) {
      const item = state.items.find((entry) => entry.productId === action.payload);
      if (item) {
        item.quantity += 1;
      } else {
        state.items.push({ productId: action.payload, quantity: 1 });
      }
    },
    removeItem(state, action: PayloadAction<number>) {
      state.items = withoutProduct(state.items, action.payload);
    },
    setQuantity(state, action: PayloadAction<{ productId: number; quantity: number }>) {
      const { productId } = action.payload;
      const quantity = Math.floor(action.payload.quantity);
      if (!Number.isFinite(quantity)) return;
      if (quantity <= 0) {
        state.items = withoutProduct(state.items, productId);
        return;
      }
      const item = state.items.find((entry) => entry.productId === productId);
      if (item) item.quantity = quantity;
    },
    clearCart: () => initialState,
  },
});

export const { addItem, removeItem, setQuantity, clearCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
