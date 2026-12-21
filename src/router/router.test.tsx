import { describe, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from './router.tsx';
import userEvent from '@testing-library/user-event';

function renderAt(url: string) {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createAppRouter(history);
  render(<RouterProvider router={router} />);
  return { router };
}

describe('Router Component Testing', () => {
  it('Show 404 on not existing site', async () => {
    renderAt('/xyz');
    expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
  });

  it('Show 404 for url passing id that is not number', async () => {
    renderAt('/characters/xxx');
    expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
  });

  it('Show detail page after passing number id', async () => {
    renderAt('/characters/5');
    const list = await screen.findByRole('region', { name: 'List' });
    expect(await within(list).findByRole('heading', { name: 'Detail' })).toBeInTheDocument();
  });

  it('Show 404 page after passing lass than 1', async () => {
    renderAt('/characters/0');
    expect(await screen.findByRole('heading', { name: 'Not found' })).toBeInTheDocument();
  });

  it('Index page correctly redirect', async () => {
    const { router } = renderAt('/');
    await waitFor(() => expect(router.state.location.pathname).toBe('/characters'));
  });

  it('About page is shown', async () => {
    renderAt('/about');
    expect(await screen.findByRole('heading', { name: 'About Page' })).toBeInTheDocument();
  });

  it.each(['/characters', '/about', '/does-not-exist'])('shows the nav on %s', async (url) => {
    renderAt(url);
    const nav = await screen.findByRole('navigation');
    expect(within(nav).getByRole('link', { name: 'About' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'List' })).toBeInTheDocument();
  });

  it('navigates to About when the nav link is clicked', async () => {
    const user = userEvent.setup();
    const { router } = renderAt('/characters');
    await user.click(await screen.findByRole('link', { name: 'About' }));
    expect(await screen.findByRole('heading', { name: /about/iu })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/about');
  });
});
