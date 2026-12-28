import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from './router.ts';
import { makeStore } from './store.ts';
import { mockProducts } from '../test/mockFetch.ts';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'bag.png' },
  { id: 2, title: 'T-shirt', price: 22.3, image: 'shirt.png' },
];

function renderApp(url = '/', store = makeStore()) {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createAppRouter(history);
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { store, router, user: userEvent.setup() };
}

const cartItems = () => screen.findByRole('status', { name: 'Cart items' });

describe('routing and layout', () => {
  it('shows the products page at /', async () => {
    mockProducts(products);
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
  });

  it('shows the not found page for an unknown URL', async () => {
    mockProducts(products);
    renderApp('/nope');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('keeps the same summary element and its state after navigating to the cart', async () => {
    mockProducts(products);
    const { router, user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Add to cart: Backpack' }));
    const summaryBefore = screen.getByRole('region', { name: 'Cart' });
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    await screen.findByRole('heading', { name: 'Your cart' });
    expect(router.state.location.pathname).toBe('/cart');
    expect(screen.getByRole('region', { name: 'Cart' })).toBe(summaryBefore);
    expect(await cartItems()).toHaveTextContent('1 item');
    expect(within(summaryBefore).getByText('Total: $109.95')).toBeInTheDocument();
  });
});

describe('cart summary', () => {
  it('says the cart is empty', async () => {
    mockProducts(products);
    renderApp('/');
    expect(await cartItems()).toHaveTextContent('Your cart is empty');
  });

  it('keeps the count and total after navigating to the cart', async () => {
    mockProducts(products);
    const { router, user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Add to cart: Backpack' }));
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    await screen.findByRole('heading', { name: 'Your cart' });
    expect(router.state.location.pathname).toBe('/cart');
    expect(await cartItems()).toHaveTextContent('1 item');
    expect(screen.getByText('Total: $109.95')).toBeInTheDocument();
  });

  it('shows that the total is being calculated while products load', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    renderApp('/cart', makeStore({ cart: { items: [{ productId: 1, quantity: 2 }] } }));
    expect(await cartItems()).toHaveTextContent('2 items');
    expect(screen.getByText('Calculating total…')).toBeInTheDocument();
  });

  it('says the total is unavailable when products fail to load', async () => {
    mockProducts({}, 500);
    renderApp('/cart', makeStore({ cart: { items: [{ productId: 1, quantity: 1 }] } }));
    expect(await screen.findByText('Total unavailable')).toBeInTheDocument();
  });

  it('notes products that no longer exist', async () => {
    mockProducts(products);
    renderApp(
      '/cart',
      makeStore({
        cart: {
          items: [
            { productId: 1, quantity: 1 },
            { productId: 99, quantity: 1 },
          ],
        },
      }),
    );
    expect(await screen.findByText('Total: $109.95 (1 unavailable)')).toBeInTheDocument();
  });
});
