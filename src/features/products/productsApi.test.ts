import { describe, expect, it } from 'vitest';
import { parseProducts } from './productsApi.ts';

const valid = { id: 1, title: 'Backpack', price: 109.95, image: 'bag.png' };

describe('parseProducts', () => {
  it('keeps valid products', () => {
    expect(parseProducts([valid])).toEqual([valid]);
  });

  it('skips broken products', () => {
    expect(parseProducts([valid, { id: 'x' }])).toEqual([valid]);
  });

  it('throws when the data is not a list', () => {
    expect(() => parseProducts({})).toThrow('unexpected data');
  });
});
