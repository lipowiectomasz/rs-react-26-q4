import type { Page } from '@playwright/test';

export function shop(page: Page) {
  const summary = page.getByRole('region', { name: 'Cart', exact: true });
  return {
    summary,
    summaryCount: summary.getByRole('status', { name: 'Cart items' }),
    viewCart: summary.getByRole('link', { name: 'View cart' }),
    cartPage: page.getByRole('region', { name: 'Your cart', exact: true }),
    addToCart: (title: string) => page.getByRole('button', { name: `Add to cart: ${title}` }),
    inCart: (title: string) => page.getByRole('article', { name: title }).getByText(/^In cart:/u),
    increase: (title: string) => page.getByRole('button', { name: `Increase quantity: ${title}` }),
    quantity: (title: string) => page.getByRole('spinbutton', { name: `Quantity: ${title}` }),
    remove: (title: string) => page.getByRole('button', { name: `Remove: ${title}` }),
    themeToggle: page.getByRole('button', { name: /switch to (dark|light) mode/iu }),
  };
}
