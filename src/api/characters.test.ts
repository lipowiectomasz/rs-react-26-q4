import { describe, expect, it, vi } from 'vitest';
import { EMPTY_PAGE, fetchCharacter, fetchCharacters } from './characters.ts';

const rick = { id: 1, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: 'rick.png' };
const listBody = { info: { pages: 42 }, results: [rick] };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function mockFetch(response: Response) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
}

function newSignal(): AbortSignal {
  return new AbortController().signal;
}

function requestedUrl(spy: ReturnType<typeof mockFetch>): URL {
  return new URL(String(spy.mock.calls[0]?.[0]));
}

describe('fetchCharacters', () => {
  it('returns the characters and the number of pages', async () => {
    mockFetch(jsonResponse(listBody));
    await expect(fetchCharacters({ page: 1 }, newSignal())).resolves.toEqual({
      characters: [rick],
      totalPages: 42,
    });
  });

  it('sends the page and the search as name', async () => {
    const spy = mockFetch(jsonResponse(listBody));
    await fetchCharacters({ page: 3, search: 'rick' }, newSignal());
    const url = requestedUrl(spy);
    expect(url.searchParams.get('page')).toBe('3');
    expect(url.searchParams.get('name')).toBe('rick');
  });

  it('leaves out name when there is no search', async () => {
    const spy = mockFetch(jsonResponse(listBody));
    await fetchCharacters({ page: 1 }, newSignal());
    expect(requestedUrl(spy).searchParams.has('name')).toBe(false);
  });

  it('passes the abort signal to fetch', async () => {
    const spy = mockFetch(jsonResponse(listBody));
    const signal = newSignal();
    await fetchCharacters({ page: 1 }, signal);
    expect(spy).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ signal }));
  });

  it('returns an empty page for a 404', async () => {
    mockFetch(jsonResponse({ error: 'There is nothing here' }, 404));
    await expect(fetchCharacters({ page: 999 }, newSignal())).resolves.toEqual(EMPTY_PAGE);
  });

  it('throws an error with the status for a 500', async () => {
    mockFetch(jsonResponse({}, 500));
    await expect(fetchCharacters({ page: 1 }, newSignal())).rejects.toThrow('status 500');
  });

  it('throws a readable error when the network fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(fetchCharacters({ page: 1 }, newSignal())).rejects.toThrow(
      "Can't reach the character service",
    );
  });

  it('rethrows the original error when aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const abortError = new DOMException('Aborted', 'AbortError');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);
    await expect(fetchCharacters({ page: 1 }, controller.signal)).rejects.toBe(abortError);
  });

  it('rethrows the original error when aborted while reading the body', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');
    const response = jsonResponse(listBody);
    vi.spyOn(response, 'json').mockImplementation(() => {
      controller.abort();
      return Promise.reject(abortError);
    });
    mockFetch(response);
    await expect(fetchCharacters({ page: 1 }, controller.signal)).rejects.toBe(abortError);
  });

  it('rejects invalid JSON', async () => {
    mockFetch(new Response('not json', { status: 200 }));
    await expect(fetchCharacters({ page: 1 }, newSignal())).rejects.toThrow('unexpected data');
  });

  it('rejects a response without results', async () => {
    mockFetch(jsonResponse({ info: { pages: 1 } }));
    await expect(fetchCharacters({ page: 1 }, newSignal())).rejects.toThrow('unexpected data');
  });

  it('rejects a response without the number of pages', async () => {
    mockFetch(jsonResponse({ info: {}, results: [] }));
    await expect(fetchCharacters({ page: 1 }, newSignal())).rejects.toThrow('unexpected data');
  });

  it('skips characters with a broken shape', async () => {
    mockFetch(jsonResponse({ info: { pages: 1 }, results: [rick, { id: 'x' }] }));
    await expect(fetchCharacters({ page: 1 }, newSignal())).resolves.toEqual({
      characters: [rick],
      totalPages: 1,
    });
  });

  it('skips a character with an unknown status', async () => {
    mockFetch(
      jsonResponse({ info: { pages: 1 }, results: [rick, { ...rick, id: 2, status: 'alive' }] }),
    );
    await expect(fetchCharacters({ page: 1 }, newSignal())).resolves.toEqual({
      characters: [rick],
      totalPages: 1,
    });
  });

  const rickDetails = {
    ...rick,
    gender: 'Male',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
  };

  describe('fetchCharacter', () => {
    it('returns the character with origin and location names', async () => {
      const spy = mockFetch(jsonResponse(rickDetails));
      await expect(fetchCharacter(1, newSignal())).resolves.toEqual({
        ...rick,
        gender: 'Male',
        origin: 'Earth (C-137)',
        location: 'Citadel of Ricks',
      });
      expect(requestedUrl(spy).pathname).toBe('/api/character/1');
    });

    it('returns null for a 404', async () => {
      mockFetch(jsonResponse({ error: 'Character not found' }, 404));
      await expect(fetchCharacter(99999, newSignal())).resolves.toBeNull();
    });

    it('rejects a character without gender', async () => {
      const { gender: _gender, ...noGender } = rickDetails;
      mockFetch(jsonResponse(noGender));
      await expect(fetchCharacter(1, newSignal())).rejects.toThrow('unexpected data');
    });

    it('rejects a character without an origin name', async () => {
      mockFetch(jsonResponse({ ...rickDetails, origin: {} }));
      await expect(fetchCharacter(1, newSignal())).rejects.toThrow('unexpected data');
    });

    it('rejects a broken character', async () => {
      mockFetch(jsonResponse({ id: 'x' }));
      await expect(fetchCharacter(1, newSignal())).rejects.toThrow('unexpected data');
    });
  });
});
