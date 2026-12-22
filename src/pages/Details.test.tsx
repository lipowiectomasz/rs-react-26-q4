import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { createAppRouter } from '../router/router.tsx';

const rick = { id: 1, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: 'rick.png' };
const morty = { id: 2, name: 'Morty Smith', status: 'Alive', species: 'Human', image: 'morty.png' };
const rickDetails = {
  ...rick,
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};
const mortyDetails = {
  ...morty,
  gender: 'Male',
  origin: { name: 'unknown' },
  location: { name: 'Earth' },
};

function defaultDetail(id: string): Promise<Response> {
  return Promise.resolve(jsonResponse(id === '2' ? mortyDetails : rickDetails));
}

function listCalls(spy: ReturnType<typeof mockApi>) {
  return spy.mock.calls.filter(
    ([input]) => !/\/character\/\d+$/u.test(new URL(String(input)).pathname),
  );
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function mockApi(detail: (id: string) => Promise<Response> = defaultDetail) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = new URL(String(input));
    const match = /\/character\/(\d+)$/u.exec(url.pathname);
    if (match) return detail(match[1] ?? '');
    return Promise.resolve(jsonResponse({ info: { pages: 3 }, results: [rick, morty] }));
  });
}

function renderAt(url: string) {
  const history = createMemoryHistory({ initialEntries: [url] });
  const router = createAppRouter(history, { defaultPendingMs: 0 });
  render(<RouterProvider router={router} />);
  return { router };
}

const detailRegion = () => screen.queryByRole('region', { name: 'Rick Sanchez' });

describe('Details', () => {
  it('shows no detail on first load', async () => {
    mockApi();
    renderAt('/characters?page=1');
    await screen.findByRole('link', { name: 'Rick Sanchez' });
    expect(detailRegion()).not.toBeInTheDocument();
  });

  it('opens the detail inside the list when a character is clicked', async () => {
    mockApi();
    const user = userEvent.setup();
    renderAt('/characters?page=1');
    await user.click(await screen.findByRole('link', { name: 'Rick Sanchez' }));
    const list = screen.getByRole('region', { name: 'List' });
    const detail = await within(list).findByRole('region', { name: 'Rick Sanchez' });
    expect(within(detail).getByRole('img', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(within(detail).getByText('Earth (C-137)')).toBeInTheDocument();
  });

  it('shows a loading indicator while the detail loads', async () => {
    mockApi(() => new Promise(() => {}));
    renderAt('/characters/1?page=1');
    expect(await screen.findByRole('status')).toHaveTextContent('Loading details');
  });

  it('closes the detail and keeps page and search', async () => {
    mockApi();
    const user = userEvent.setup();
    const { router } = renderAt('/characters/1?page=2&search=rick');
    const detail = await screen.findByRole('region', { name: 'Rick Sanchez' });
    await user.click(within(detail).getByRole('link', { name: 'Close' }));
    expect(detailRegion()).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toEqual({ page: 2, search: 'rick' });
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('shows "Character not found" next to the list for a missing character', async () => {
    mockApi(() => Promise.resolve(jsonResponse({ error: 'Character not found' }, 404)));
    renderAt('/characters/99999?page=1');
    expect(await screen.findByRole('heading', { name: 'Character not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('shows an error with Try again when the detail fails', async () => {
    mockApi(() => Promise.resolve(jsonResponse({}, 500)));
    renderAt('/characters/1?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('status 500');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('switches to another character when only the id changes', async () => {
    const spy = mockApi();
    const user = userEvent.setup();
    renderAt('/characters/1?page=1');
    await screen.findByRole('region', { name: 'Rick Sanchez' });
    await user.click(screen.getByRole('link', { name: 'Morty Smith' }));
    expect(await screen.findByRole('region', { name: 'Morty Smith' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Rick Sanchez' })).not.toBeInTheDocument();
    expect(listCalls(spy)).toHaveLength(1);
  });

  it('loads the detail again when Try again is clicked', async () => {
    const detail = vi
      .fn<(id: string) => Promise<Response>>()
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(rickDetails));
    mockApi(detail);
    const user = userEvent.setup();
    renderAt('/characters/1?page=1');
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(detail).toHaveBeenCalledTimes(2);
  });

  it('closes the not found state and keeps page and search', async () => {
    mockApi(() => Promise.resolve(jsonResponse({ error: 'Character not found' }, 404)));
    const user = userEvent.setup();
    const { router } = renderAt('/characters/99999?page=2&search=rick');
    const notFound = await screen.findByRole('region', { name: 'Character not found' });
    await user.click(within(notFound).getByRole('link', { name: 'Close' }));
    expect(screen.queryByRole('heading', { name: 'Character not found' })).not.toBeInTheDocument();
    expect(router.state.location.search).toEqual({ page: 2, search: 'rick' });
  });

  it('closes the error state', async () => {
    mockApi(() => Promise.resolve(jsonResponse({}, 500)));
    const user = userEvent.setup();
    const { router } = renderAt('/characters/1?page=1');
    const alert = await screen.findByRole('alert');
    await user.click(within(alert).getByRole('link', { name: 'Close' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
  });
});
