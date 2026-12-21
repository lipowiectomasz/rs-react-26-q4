import { describe, expect, it } from 'vitest';
import { parsePage, validateCharacterSearch } from './characterSearch.ts';

describe('parsePage', () => {
  it.each([
    [undefined, 1],
    ['abc', 1],
    [-3, 1],
    [0, 1],
    [2.5, 1],
    [3, 3],
    ['4', 4],
  ])('turns %s into %s', (raw, expected) => {
    expect(parsePage(raw)).toBe(expected);
  });
});

describe('ValidateCharacterSearch', () => {
  it('leaves out an empty search', () => {
    expect(validateCharacterSearch({ page: 2, search: '   ' })).toEqual({ page: 2 });
  });

  it('Keeps a trimmed search', () => {
    expect(validateCharacterSearch({ page: 1, search: ' rick ' })).toEqual({
      page: 1,
      search: 'rick',
    });
  });
});
