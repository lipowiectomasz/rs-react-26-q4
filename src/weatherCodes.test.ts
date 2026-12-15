import { describe, expect, it } from 'vitest';
import { describeWeather } from './weatherCodes.ts';

describe('describeWeather', () => {
  it('returns a description for a known WMO code', () => {
    expect(describeWeather(3)).toBe('Overcast');
  });

  it('returns "Unknown" for a code it does not know', () => {
    expect(describeWeather(999)).toBe('Unknown');
  });

  it('handles code 0 (Clear sky)', () => {
    expect(describeWeather(0)).toBe('Clear sky');
  });
});
