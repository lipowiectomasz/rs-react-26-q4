import type { Units } from './types';

export function formatTemperature(value: number, units: Units): string {
  return `${value}${units === 'imperial' ? '\u00B0F' : '\u00B0C'}`;
}
