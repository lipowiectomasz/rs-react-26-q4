import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from '../app/router.ts';
import { makeStore } from '../app/store.ts';
import { ThemeProvider } from '../theme/ThemeProvider.tsx';

export function renderApp(url = '/', store = makeStore()) {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createAppRouter(history);
  render(
    <ThemeProvider>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </ThemeProvider>,
  );
  return { store, router, user: userEvent.setup() };
}
