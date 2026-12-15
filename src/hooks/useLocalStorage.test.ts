import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage.ts';

const KEY = 'test-key';
const parseString = (raw: unknown) => (typeof raw === 'string' ? raw : null);

function renderStorage() {
  return renderHook(() => useLocalStorage(KEY, 'metric', parseString));
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('useLocalStorage', () => {
  it('returns the initial value when nothing is stored', () => {
    const { result } = renderStorage();
    expect(result.current[0]).toBe('metric');
  });

  it('reads a stored value', () => {
    localStorage.setItem(KEY, JSON.stringify('imperial'));
    const { result } = renderStorage();
    expect(result.current[0]).toBe('imperial');
  });

  it('falls back to the initial value for invalid JSON', () => {
    localStorage.setItem(KEY, '{oops');
    const { result } = renderStorage();
    expect(result.current[0]).toBe('metric');
  });

  it('falls back to the initial value when parse rejects the data', () => {
    localStorage.setItem(KEY, JSON.stringify(42));
    const { result } = renderStorage();
    expect(result.current[0]).toBe('metric');
  });

  it('writes the new value to storage', () => {
    const { result } = renderStorage();
    act(() => result.current[1]('imperial'));
    expect(result.current[0]).toBe('imperial');
    expect(localStorage.getItem(KEY)).toBe(JSON.stringify('imperial'));
  });

  it('keeps the same setter between renders', () => {
    const { result, rerender } = renderStorage();
    const firstSetter = result.current[1];
    rerender();
    expect(result.current[1]).toBe(firstSetter);
  });

  it('does not crash when reading storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const { result } = renderStorage();
    expect(result.current[0]).toBe('metric');
  });

  it('keeps working in memory when writing storage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });
    const { result } = renderStorage();
    act(() => result.current[1]('imperial'));
    expect(result.current[0]).toBe('imperial');
  });
});
