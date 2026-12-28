import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { makeStore, type AppStore } from '../app/store.ts';

export function renderWithProviders(ui: ReactElement, store: AppStore = makeStore()) {
  return { store, ...render(<Provider store={store}>{ui}</Provider>) };
}
