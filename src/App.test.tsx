import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App.tsx';

const geo = { results: [{ name: 'Paris', latitude: 48.85, longitude: 2.35 }] };
const forecast = { current: { temperature_2m: 12.5, weather_code: 3 } };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function renderApp() {
  const user = userEvent.setup();
  render(<App />);
  const submit = () => user.click(screen.getByRole('button', { name: 'Search' }));
  async function search(city: string) {
    await user.type(screen.getByRole('textbox', { name: /city/iu }), city);
    await submit();
  }
  return { user, search, submit };
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('App search flow', () => {
  it('shows loading while the request is pending', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    const { search } = renderApp();
    await search('Paris');
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('shows the weather after geocoding and forecast succeed', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast));
    const { search } = renderApp();
    await search('Paris');
    expect(await screen.findByRole('heading', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByText('12.5\u00B0C')).toBeInTheDocument();
    expect(screen.getByText('Overcast')).toBeInTheDocument();
  });

  it('shows a not found message for an unknown city', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(jsonResponse({}));
    const { search } = renderApp();
    await search('xyz');
    expect(await screen.findByRole('alert')).toHaveTextContent('not found');
  });

  it('shows a connection message when the network fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { search } = renderApp();
    await search('Paris');
    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the weather service");
  });

  it('retries the same city after an error', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast));
    const { search, submit } = renderApp();
    await search('Paris');
    await screen.findByRole('alert');
    await submit();
    expect(await screen.findByRole('heading', { name: 'Paris' })).toBeInTheDocument();
  });

  it('skips a repeated search after success', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast));
    const { search, submit } = renderApp();
    await search('Paris');
    await screen.findByRole('heading', { name: 'Paris' });
    await submit();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
  });

  it('ignores an aborted search when a new one starts', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockImplementationOnce(
        (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError')),
            );
          }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.4 }] }),
      )
      .mockResolvedValueOnce(jsonResponse(forecast));
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByRole('textbox', { name: /city/iu });
    await user.type(input, 'Paris');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.clear(input);
    await user.type(input, 'Berlin');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('saves the current result and shows it as Saved', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast));
    const { user, search } = renderApp();
    await search('Paris');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
    const list = screen.getByRole('list', { name: 'Saved locations' });
    expect(within(list).getByRole('heading', { name: 'Paris (metric)' })).toBeInTheDocument();
  });

  it('keeps a saved item error separate from the search error', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse({}));
    const { user, search } = renderApp();
    await search('Paris');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Refetch Paris (metric)' }));
    const list = screen.getByRole('list', { name: 'Saved locations' });
    expect(await within(list).findByRole('alert')).toHaveTextContent("Can't reach");
    await user.clear(screen.getByRole('textbox', { name: /city/iu }));
    await search('xyz');
    await screen.findByText(/not found/iu);
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(within(list).getByRole('alert')).toHaveTextContent("Can't reach");
  });

  it('shows Save again after the saved item is removed', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast));
    const { user, search } = renderApp();
    await search('Paris');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Remove Paris (metric)' }));
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('keeps saved locations after a reload', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(geo))
      .mockResolvedValueOnce(jsonResponse(forecast));
    const { user, search } = renderApp();
    await search('Paris');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    cleanup();
    render(<App />);
    const list = screen.getByRole('list', { name: 'Saved locations' });
    expect(within(list).getByRole('heading', { name: 'Paris (metric)' })).toBeInTheDocument();
  });

  it('keeps the saved list working while the results area shows the fallback', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Throw test error' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong in this section.');
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /city/iu })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/search for a city/iu)).toBeInTheDocument();
  });
});
