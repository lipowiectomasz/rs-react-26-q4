import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductList } from './ProductList.tsx';
import { makeStore } from '../../app/store.ts';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { jsonResponse, mockProducts, requestUrl } from '../../test/mockFetch.ts';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'bag.png' },
  { id: 2, title: 'T-shirt', price: 22.3, image: 'shirt.png' },
];

const card = (title: string) => screen.getByRole('article', { name: title });

describe('ProductList', () => {
  it('shows a loading status while products load', () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    renderWithProviders(<ProductList />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading products');
  });

  it('shows each product with its price', async () => {
    mockProducts(products);
    renderWithProviders(<ProductList />);
    await screen.findByRole('article', { name: 'Backpack' });
    expect(within(card('Backpack')).getByText('$109.95')).toBeInTheDocument();
    expect(within(card('T-shirt')).getByText('$22.30')).toBeInTheDocument();
  });

  it('requests the products endpoint', async () => {
    const spy = mockProducts(products);
    renderWithProviders(<ProductList />);
    await screen.findByRole('article', { name: 'Backpack' });
    const input = spy.mock.calls[0]?.[0];
    expect(input && requestUrl(input)).toBe('https://fakestoreapi.com/products');
  });

  it('adds a product and shows how many are in the cart', async () => {
    mockProducts(products);
    const user = userEvent.setup();
    const { store } = renderWithProviders(<ProductList />);
    const button = await screen.findByRole('button', { name: 'Add to cart: Backpack' });
    await user.click(button);
    await user.click(button);
    expect(within(card('Backpack')).getByText('In cart: 2')).toBeInTheDocument();
    expect(within(card('T-shirt')).queryByText(/in cart/iu)).not.toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it('shows the quantity already in a preloaded cart', async () => {
    mockProducts(products);
    renderWithProviders(
      <ProductList />,
      makeStore({ cart: { items: [{ productId: 2, quantity: 3 }] } }),
    );
    await screen.findByRole('article', { name: 'T-shirt' });
    expect(within(card('T-shirt')).getByText('In cart: 3')).toBeInTheDocument();
  });

  it('shows an error and loads again on Try again', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(products));
    const user = userEvent.setup();
    renderWithProviders(<ProductList />);
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load products");
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
  });
});
