import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from '../router/router.tsx';

const rick = { id: 5, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: 'rick.png' };
const rickDetails = {
  ...rick,
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function mockApi() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = new URL(String(input));
    const body = /\/character\/\d+$/u.test(url.pathname)
      ? rickDetails
      : { info: { pages: 3 }, results: [rick] };
    return Promise.resolve(jsonResponse(body));
  });
}

function renderAt(url: string) {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createAppRouter(history, { defaultPendingMs: 0 });
  render(<RouterProvider router={router} />);
  return { router, history, user: userEvent.setup() };
}

const searchbox = () => screen.findByRole('searchbox', { name: 'Search characters' });

describe('SearchForm', () => {
  it('puts the search in the URL with page 1', async () => {
    mockApi();
    const { router, user } = renderAt('/characters?page=1');
    await user.type(await searchbox(), 'rick{Enter}');
    expect(router.state.location.search).toEqual({ page: 1, search: 'rick' });
  });

  it('resets the page to 1 when searching from page 3', async () => {
    mockApi();
    const { router, user } = renderAt('/characters?page=3');
    await user.type(await searchbox(), 'rick{Enter}');
    expect(router.state.location.search).toEqual({ page: 1, search: 'rick' });
  });

  it('removes the search for a blank submit', async () => {
    mockApi();
    const { router, user } = renderAt('/characters?page=2&search=rick');
    const input = await searchbox();
    await user.clear(input);
    await user.type(input, '   {Enter}');
    expect(router.state.location.search).toEqual({ page: 1 });
  });

  it('pre-fills the input from the URL', async () => {
    mockApi();
    renderAt('/characters?page=1&search=rick');
    expect(await searchbox()).toHaveValue('rick');
  });

  it('restores the URL and the input text on Back', async () => {
    mockApi();
    const { router, history, user } = renderAt('/characters?page=1');
    await user.type(await searchbox(), 'rick{Enter}');
    expect(router.state.location.search).toEqual({ page: 1, search: 'rick' });
    history.back();
    await vi.waitFor(() => expect(router.state.location.search).toEqual({ page: 1 }));
    expect(await searchbox()).toHaveValue('');
  });

  it('keeps focus in the input after searching', async () => {
    mockApi();
    const { router, user } = renderAt('/characters?page=1');
    await user.type(await searchbox(), 'rick{Enter}');
    await vi.waitFor(() =>
      expect(router.state.location.search).toEqual({ page: 1, search: 'rick' }),
    );
    expect(await searchbox()).toHaveFocus();
  });

  it('closes an open detail when searching', async () => {
    mockApi();
    const { router, user } = renderAt('/characters/5?page=3');
    await screen.findByRole('region', { name: 'Rick Sanchez' });
    await user.type(await searchbox(), 'morty{Enter}');
    expect(router.state.location.pathname).toBe('/characters');
  });

  it('does not add a history entry for the same search on page 1', async () => {
    mockApi();
    const { history, user } = renderAt('/characters?page=1&search=rick');
    const before = history.length;
    await user.type(await searchbox(), '{Enter}');
    expect(history.length).toBe(before);
  });

  it('keeps the search box visible and focused while results load', async () => {
    let finishSearch: ((response: Response) => void) | undefined;
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = new URL(String(input));
      if (url.searchParams.get('name') === 'rick') {
        return new Promise<Response>((resolve) => {
          finishSearch = resolve;
        });
      }
      return Promise.resolve(jsonResponse({ info: { pages: 3 }, results: [rick] }));
    });
    const { user } = renderAt('/characters?page=1');
    await user.type(await searchbox(), 'rick{Enter}');
    expect(await screen.findByRole('status')).toHaveTextContent('Loading characters');
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveFocus();
    finishSearch?.(jsonResponse({ info: { pages: 1 }, results: [rick] }));
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});
