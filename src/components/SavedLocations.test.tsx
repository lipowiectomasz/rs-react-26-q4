import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useReducer } from 'react';
import { SavedLocations } from './SavedLocations.tsx';
import { savedLocationsReducer } from '../state/savedLocations.ts';
import type { SavedLocation } from '../types.ts';

const paris: SavedLocation = {
  id: 'a',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  weather: { tempC: 12.5, code: 3, fetchedAt: 1000 },
  status: 'success',
};

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200 });
}

function Harness({ initial }: { initial: SavedLocation[] }) {
  const [items, dispatch] = useReducer(savedLocationsReducer, initial);
  return <SavedLocations items={items} dispatch={dispatch} />;
}

function renderList(initial: SavedLocation[]) {
  const user = userEvent.setup();
  render(<Harness initial={initial} />);
  return { user };
}

const refetchButton = () => screen.getByRole('button', { name: 'Refetch Paris (metric)' });
const removeButton = () => screen.getByRole('button', { name: 'Remove Paris (metric)' });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SavedLocations', () => {
  it('shows a message when nothing is saved', () => {
    renderList([]);
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('shows each saved location with its weather', () => {
    renderList([paris]);
    const row = screen.getByRole('listitem');
    expect(within(row).getByRole('heading', { name: 'Paris (metric)' })).toBeInTheDocument();
    expect(within(row).getByText('12.5\u00B0C, Overcast')).toBeInTheDocument();
  });

  it('removes a location', async () => {
    const { user } = renderList([paris]);
    await user.click(removeButton());
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('disables Refetch and shows Refreshing while loading', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    const { user } = renderList([paris]);
    await user.click(refetchButton());
    expect(refetchButton()).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Refreshing');
  });

  it('shows new weather after a successful refetch', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse({ current: { temperature_2m: 14, weather_code: 0 } }),
    );
    const { user } = renderList([paris]);
    await user.click(refetchButton());
    expect(await screen.findByText('14\u00B0C, Clear sky')).toBeInTheDocument();
  });

  it('keeps the cached weather and shows the error when refetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { user } = renderList([paris]);
    await user.click(refetchButton());
    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the weather service");
    expect(screen.getByText('12.5\u00B0C, Overcast')).toBeInTheDocument();
  });

  it('aborts the request when the item is removed during a refetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );
    const { user } = renderList([paris]);
    await user.click(refetchButton());
    await user.click(removeButton());
    expect(fetchSpy.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('refetches only the row with the matching units', async () => {
    const parisImperial: SavedLocation = {
      ...paris,
      id: 'b',
      units: 'imperial',
      weather: { tempC: 54.5, code: 3, fetchedAt: 1000 },
    };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise(() => {}));
    const { user } = renderList([paris, parisImperial]);
    await user.click(screen.getByRole('button', { name: 'Refetch Paris (imperial)' }));
    expect(screen.getByRole('button', { name: 'Refetch Paris (imperial)' })).toBeDisabled();
    expect(refetchButton()).toBeEnabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0]?.[0])).toContain('temperature_unit=fahrenheit');
  });
});
