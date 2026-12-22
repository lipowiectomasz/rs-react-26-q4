import { describe, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from './router.tsx';
import userEvent from '@testing-library/user-event';

function renderAt(...entries: string[]) {
  const history = createMemoryHistory({
    initialEntries: entries,
    initialIndex: entries.length - 1,
  });
  const router = createAppRouter(history, { defaultPendingMs: 0 });
  render(<RouterProvider router={router} />);
  return { router, history };
}

function pageInUrl(searchStr: string) {
  return new URLSearchParams(searchStr).get('page');
}

const rickDetails = {
  id: 5,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'rick.png',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

beforeEach(() => {
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = new URL(String(input));
    const body = /\/character\/\d+$/u.test(url.pathname)
      ? rickDetails
      : { info: { pages: 1 }, results: [] };
    return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
  });
});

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
    expect(await within(list).findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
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

  it.each(['/characters', '/characters?page=abc', '/characters?page=-3'])(
    'rewrites %s to page=1 in the URL',
    async (url) => {
      const { router } = renderAt(url);
      await waitFor(() => expect(router.state.location.search).toEqual({ page: 1 }));
      expect(pageInUrl(router.state.location.searchStr)).toBe('1');
    },
  );

  it('keeps the search text when fixing the page', async () => {
    const { router } = renderAt('/characters?page=abc&search=rick');
    await waitFor(() => expect(router.state.location.search).toEqual({ page: 1, search: 'rick' }));
  });

  it('leaves a valid URL unchanged', async () => {
    const { router } = renderAt('/characters?page=3&search=rick');
    await screen.findByRole('region', { name: 'List' });
    expect(router.state.location.search).toEqual({ page: 3, search: 'rick' });
    expect(pageInUrl(router.state.location.searchStr)).toBe('3');
  });

  it('sets exactly page=1 when the page is invalid', async () => {
    const { router } = renderAt('/characters?page=abc');
    await waitFor(() => expect(pageInUrl(router.state.location.searchStr)).toBe('1'));
  });

  it('removes a blank search from the URL', async () => {
    const { router } = renderAt('/characters?page=2&search=%20%20');
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.searchStr).has('search')).toBe(false),
    );
  });

  it('does not keep the invalid URL in history', async () => {
    const { router, history } = renderAt('/about', '/characters?page=abc');
    await waitFor(() => expect(pageInUrl(router.state.location.searchStr)).toBe('1'));
    history.back();
    await waitFor(() => expect(router.state.location.pathname).toBe('/about'));
  });

  it('shows author info and the course link on the About page', async () => {
    renderAt('/about');
    await screen.findByRole('heading', { name: 'About Page' });
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
    expect(screen.getByText(/Tomasz Lipowiec/u)).toBeInTheDocument();
  });

  it('goes back to the list from the 404 page', async () => {
    const user = userEvent.setup();
    const { router } = renderAt('/does-not-exist');
    await user.click(await screen.findByRole('link', { name: 'Back to the character list' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/characters'));
    expect(router.state.location.search).toEqual({ page: 1 });
  });
});
