import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from '../router/router.tsx';

const rick = { id: 1, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: 'rick.png' };
const morty = { id: 2, name: 'Morty Smith', status: 'Alive', species: 'Human', image: 'morty.png' };
const summer = {
  id: 3,
  name: 'Summer Smith',
  status: 'Alive',
  species: 'Human',
  image: 'summer.png',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function mockTwoPages() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const page = new URL(String(input)).searchParams.get('page');
    const results = page === '2' ? [summer] : [rick, morty];
    return Promise.resolve(jsonResponse({ info: { pages: 2 }, results }));
  });
}

function renderAt(url: string) {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createAppRouter(history, { defaultPendingMs: 0 });
  render(<RouterProvider router={router} />);
  return { router };
}

function pageInUrl(searchStr: string) {
  return new URLSearchParams(searchStr).get('page');
}

describe('List', () => {
  it('renders the characters from the API', async () => {
    mockTwoPages();
    renderAt('/characters?page=1');
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Morty Smith' })).toBeInTheDocument();
  });

  it('goes to page 2 through the URL when Next is clicked', async () => {
    mockTwoPages();
    const user = userEvent.setup();
    const { router } = renderAt('/characters?page=1');
    const pagination = await screen.findByRole('navigation', { name: 'Pagination' });
    await user.click(within(pagination).getByRole('link', { name: 'Next' }));
    expect(await screen.findByRole('link', { name: 'Summer Smith' })).toBeInTheDocument();
    expect(pageInUrl(router.state.location.searchStr)).toBe('2');
  });

  it('keeps the search when changing page', async () => {
    mockTwoPages();
    const user = userEvent.setup();
    const { router } = renderAt('/characters?page=1&search=smith');
    const pagination = await screen.findByRole('navigation', { name: 'Pagination' });
    await user.click(within(pagination).getByRole('link', { name: 'Next' }));
    await screen.findByRole('link', { name: 'Summer Smith' });
    expect(router.state.location.search).toEqual({ page: 2, search: 'smith' });
  });

  it('shows no pagination while loading', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    renderAt('/characters?page=1');
    expect(await screen.findByRole('status')).toHaveTextContent('Loading characters');
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('shows not found with a link to page 1 for a page past the end', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ error: 'There is nothing here' }, 404),
    );
    renderAt('/characters?page=50');
    expect(await screen.findByText(/characters not found/iu)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to page 1' })).toBeInTheDocument();
  });

  it('offers to clear the search when nothing matches', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ error: 'There is nothing here' }, 404),
    );
    renderAt('/characters?page=1&search=zzzz');
    expect(await screen.findByRole('link', { name: 'Clear search' })).toBeInTheDocument();
  });

  it('shows the error UI for a 500', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}, 500));
    renderAt('/characters?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('status 500');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('keeps page and search in the character link', async () => {
    mockTwoPages();
    renderAt('/characters?page=2&search=smith');
    const link = await screen.findByRole('link', { name: 'Summer Smith' });
    const href = new URL(link.getAttribute('href') ?? '', 'http://localhost');
    expect(href.pathname).toBe('/characters/3');
    expect(href.searchParams.get('page')).toBe('2');
    expect(href.searchParams.get('search')).toBe('smith');
  });

  it('goes back to the previous page and keeps the search', async () => {
    mockTwoPages();
    const user = userEvent.setup();
    const { router } = renderAt('/characters?page=2&search=smith');
    const pagination = await screen.findByRole('navigation', { name: 'Pagination' });
    await user.click(within(pagination).getByRole('link', { name: 'Previous' }));
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ page: 1, search: 'smith' });
  });

  it('loads the list again when Try again is clicked', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse({ info: { pages: 1 }, results: [rick] }));
    const user = userEvent.setup();
    renderAt('/characters?page=1');
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows no link when page 1 without a search is empty', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ info: { pages: 0 }, results: [] }),
    );
    renderAt('/characters?page=1');
    expect(await screen.findByText(/characters not found/iu)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Clear search' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Go to page 1' })).not.toBeInTheDocument();
  });
});
