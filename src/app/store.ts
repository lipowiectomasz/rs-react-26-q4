import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { cartReducer } from '../features/cart/cartSlice.ts';
import { saveCart } from '../features/cart/cartStorage.ts';
import { productsApi } from '../features/products/productsApi.ts';

const rootReducer = combineReducers({
  cart: cartReducer,
  [productsApi.reducerPath]: productsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

function cartPersistence(enabled: boolean) {
  const listener = createListenerMiddleware();
  if (enabled) {
    listener.startListening.withTypes<RootState>()({
      predicate: (_action, currentState, previousState) => currentState.cart !== previousState.cart,
      effect: (_action, api) => {
        saveCart(api.getState().cart);
      },
    });
  }
  return listener.middleware;
}

interface StoreOptions {
  persistCart?: boolean;
}

export function makeStore(preloadedState?: Partial<RootState>, options: StoreOptions = {}) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .concat(productsApi.middleware)
        .concat(cartPersistence(options.persistCart ?? false)),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
