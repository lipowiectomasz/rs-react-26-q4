import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather, geocodeCity } from './openMeteo.ts';
import type { GeoLocation } from '../types.ts';

const paris: GeoLocation = { name: 'Paris', latitude: 48.85, longitude: 2.35 };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function mockFetch(response: Response) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
}

function newSignal(): AbortSignal {
  return new AbortController().signal;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getJson (through geocodeCity)', () => {
  it('shows a connection message when fetch rejects', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(geocodeCity('Paris', newSignal())).rejects.toThrow(
      "Can't reach the weather service",
    );
  });

  it('rethrows the original error when the request was aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const abortError = new DOMException('Aborted', 'AbortError');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);
    await expect(geocodeCity('Paris', controller.signal)).rejects.toBe(abortError);
  });

  it('shows a service message when the response is not ok', async () => {
    mockFetch(jsonResponse({}, 500));
    await expect(geocodeCity('Paris', newSignal())).rejects.toThrow(
      'The weather service is having problems',
    );
  });
});

describe('geocodeCity', () => {
  it('returns the first result', async () => {
    const spy = mockFetch(jsonResponse({ results: [paris] }));
    await expect(geocodeCity('Paris', newSignal())).resolves.toEqual(paris);
    expect(String(spy.mock.calls[0]?.[0])).toContain('name=Paris');
  });

  it('reports a city that is not found when results are missing', async () => {
    mockFetch(jsonResponse({ generationtime_ms: 1 }));
    await expect(geocodeCity('xyz', newSignal())).rejects.toThrow('City "xyz" not found');
  });

  it('reports a city that is not found when results are empty', async () => {
    mockFetch(jsonResponse({ results: [] }));
    await expect(geocodeCity('xyz', newSignal())).rejects.toThrow('City "xyz" not found');
  });

  it('rejects a result with a bad latitude', async () => {
    mockFetch(jsonResponse({ results: [{ name: 'X', latitude: 'a', longitude: 1 }] }));
    await expect(geocodeCity('X', newSignal())).rejects.toThrow('unexpected data');
  });

  it('rejects a result with a bad longitude', async () => {
    mockFetch(jsonResponse({ results: [{ name: 'X', latitude: 1, longitude: null }] }));
    await expect(geocodeCity('X', newSignal())).rejects.toThrow('unexpected data');
  });

  it('falls back to the searched city when the name is missing', async () => {
    mockFetch(jsonResponse({ results: [{ latitude: 1, longitude: 2 }] }));
    await expect(geocodeCity('Paris', newSignal())).resolves.toEqual({
      name: 'Paris',
      latitude: 1,
      longitude: 2,
    });
  });
});

describe('fetchWeather', () => {
  const forecast = { current: { temperature_2m: 12.5, weather_code: 3 } };

  it('returns the weather in metric without a temperature_unit param', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const spy = mockFetch(jsonResponse(forecast));
    await expect(fetchWeather(paris, 'metric', newSignal())).resolves.toEqual({
      temperature: 12.5,
      code: 3,
      fetchedAt: 1000,
    });
    expect(String(spy.mock.calls[0]?.[0])).not.toContain('temperature_unit');
  });

  it('requests Fahrenheit for imperial', async () => {
    const spy = mockFetch(jsonResponse(forecast));
    await fetchWeather(paris, 'imperial', newSignal());
    expect(String(spy.mock.calls[0]?.[0])).toContain('temperature_unit=fahrenheit');
  });

  it('rejects a response without current', async () => {
    mockFetch(jsonResponse({}));
    await expect(fetchWeather(paris, 'metric', newSignal())).rejects.toThrow('unexpected data');
  });

  it('rejects a response with current but no weather_code', async () => {
    mockFetch(jsonResponse({ current: { temperature_2m: 5 } }));
    await expect(fetchWeather(paris, 'metric', newSignal())).rejects.toThrow('unexpected data');
  });

  it('shows the unexpected-data message for invalid JSON', async () => {
    mockFetch(new Response('not json', { status: 200 }));
    await expect(geocodeCity('Paris', newSignal())).rejects.toThrow('unexpected data');
  });

  it('passes the abort signal to fetch', async () => {
    const spy = mockFetch(jsonResponse({ results: [paris] }));
    const signal = newSignal();
    await geocodeCity('Paris', signal);
    expect(spy).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ signal }));
  });

  it('rethrows the original error when aborted while reading the body', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');
    const response = jsonResponse({});
    vi.spyOn(response, 'json').mockImplementation(() => {
      controller.abort();
      return Promise.reject(abortError);
    });
    mockFetch(response);
    await expect(geocodeCity('Paris', controller.signal)).rejects.toBe(abortError);
  });
});
