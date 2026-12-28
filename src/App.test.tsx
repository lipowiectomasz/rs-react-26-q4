import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { App } from './App.tsx';
import { renderWithProviders } from './test/renderWithProviders.tsx';
import { mockProducts } from './test/mockFetch.ts';

describe('App', () => {
  it('shows the shop heading and the product list', async () => {
    mockProducts([{ id: 1, title: 'Backpack', price: 109.95, image: 'bag.png' }]);
    renderWithProviders(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Mini-shop' })).toBeInTheDocument();
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
  });
});
