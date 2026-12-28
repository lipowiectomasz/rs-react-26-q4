import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { makeStore } from '../app/store.ts';
import { renderApp } from '../test/renderApp.tsx';
import { jsonResponse, mockProducts } from '../test/mockFetch.ts';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'bag.png' },
  { id: 2, title: 'T-shirt', price: 22.3, image: 'shirt.png' },
];

function cartWith(items: { productId: number; quantity: number }[]) {
  return makeStore({ cart: { items } });
}

const line = (title: string) => screen.findByRole('article', { name: title });

describe('CartPage', () => {
  it('says the cart is empty', async () => {
    mockProducts(products);
    renderApp('/cart');
    const page = await screen.findByRole('region', { name: 'Your cart' });
    expect(within(page).getByText(/your cart is empty/iu)).toBeInTheDocument();
    expect(within(page).getByRole('link', { name: 'Browse products' })).toBeInTheDocument();
  });

  it('shows a loading message while products load', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    renderApp('/cart', cartWith([{ productId: 1, quantity: 1 }]));
    expect(await screen.findByText('Loading cart…')).toBeInTheDocument();
  });

  it('shows each line with price, quantity and line total', async () => {
    mockProducts(products);
    renderApp('/cart', cartWith([{ productId: 2, quantity: 3 }]));
    const shirt = await line('T-shirt');
    expect(within(shirt).getByText('$22.30 each')).toBeInTheDocument();
    expect(within(shirt).getByRole('spinbutton', { name: 'Quantity: T-shirt' })).toHaveValue(3);
    expect(within(shirt).getByText('Line total: $66.90')).toBeInTheDocument();
  });

  it('increases and decreases the quantity with the buttons', async () => {
    mockProducts(products);
    const { store, user } = renderApp('/cart', cartWith([{ productId: 1, quantity: 1 }]));
    const bag = await line('Backpack');
    const decrease = within(bag).getByRole('button', { name: 'Decrease quantity: Backpack' });
    expect(decrease).toHaveAttribute('aria-disabled', 'true');
    await user.click(within(bag).getByRole('button', { name: 'Increase quantity: Backpack' }));
    expect(store.getState().cart.items[0]?.quantity).toBe(2);
    await user.click(decrease);
    expect(store.getState().cart.items[0]?.quantity).toBe(1);
  });

  it('sets the quantity by typing and keeps the item while the field is empty', async () => {
    mockProducts(products);
    const { store, user } = renderApp('/cart', cartWith([{ productId: 1, quantity: 1 }]));
    const input = within(await line('Backpack')).getByRole('spinbutton', {
      name: 'Quantity: Backpack',
    });
    await user.clear(input);
    expect(store.getState().cart.items).toHaveLength(1);
    await user.type(input, '12');
    expect(store.getState().cart.items[0]?.quantity).toBe(12);
  });

  it('restores the real quantity when the field is left empty', async () => {
    mockProducts(products);
    const { user } = renderApp('/cart', cartWith([{ productId: 1, quantity: 4 }]));
    const input = within(await line('Backpack')).getByRole('spinbutton', {
      name: 'Quantity: Backpack',
    });
    await user.clear(input);
    await user.tab();
    expect(input).toHaveValue(4);
  });

  it('removes a line, announces it and moves focus to the heading', async () => {
    mockProducts(products);
    const { user } = renderApp(
      '/cart',
      cartWith([
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 1 },
      ]),
    );
    await user.click(
      within(await line('Backpack')).getByRole('button', { name: 'Remove: Backpack' }),
    );
    expect(screen.queryByRole('article', { name: 'Backpack' })).not.toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Cart updates' })).toHaveTextContent(
      'Backpack removed from the cart.',
    );
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus();
  });

  it('shows a missing product as unavailable with a Remove button', async () => {
    mockProducts(products);
    renderApp('/cart', cartWith([{ productId: 99, quantity: 1 }]));
    const missing = await line('Unavailable product');
    expect(within(missing).getByText('This product is no longer available.')).toBeInTheDocument();
    expect(
      within(missing).getByRole('button', { name: 'Remove: Unavailable product' }),
    ).toBeInTheDocument();
  });

  it('keeps focus on − when it reaches 1', async () => {
    mockProducts(products);
    const { store, user } = renderApp('/cart', cartWith([{ productId: 1, quantity: 2 }]));
    const decrease = within(await line('Backpack')).getByRole('button', {
      name: 'Decrease quantity: Backpack',
    });
    decrease.focus();
    await user.keyboard('{Enter}');
    expect(store.getState().cart.items[0]?.quantity).toBe(1);
    expect(decrease).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(store.getState().cart.items[0]?.quantity).toBe(1);
  });

  it('lets the user retry or remove lines when products fail to load', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => Promise.resolve(jsonResponse({}, 500)));
    const { store, user } = renderApp('/cart', cartWith([{ productId: 1, quantity: 1 }]));
    const alert = await screen.findByRole('alert');
    expect(
      within(await line('Product #1')).getByRole('button', { name: 'Remove: Product #1' }),
    ).toBeInTheDocument();

    fetchSpy.mockImplementation(() => Promise.resolve(jsonResponse(products)));
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await line('Backpack')).toBeInTheDocument();
    expect(store.getState().cart.items).toHaveLength(1);
  });
});
