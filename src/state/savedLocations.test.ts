import { describe, expect, it } from 'vitest';
import { savedLocationsReducer as reducer } from './savedLocations.ts';
import type { SavedLocation } from '../types.ts';

const paris = { name: 'Paris', latitude: 48.85, longitude: 2.35 };
const weather = { tempC: 12.5, code: 3, fetchedAt: 1000 };
const newWeather = { tempC: 14, code: 0, fetchedAt: 2000 };

const parisItem: SavedLocation = { id: 'a', ...paris, units: 'metric', weather, status: 'success' };
const berlinItem: SavedLocation = {
  id: 'b',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.4,
  units: 'metric',
  weather,
  status: 'success',
};

describe('savedLocationsReducer', () => {
  describe('add', () => {
    it('adds a new item with success status', () => {
      const state = reducer([], {
        type: 'add',
        id: 'a',
        location: paris,
        units: 'metric',
        weather,
      });
      expect(state).toEqual([parisItem]);
    });

    it('rejects the same place with the same units', () => {
      const state = [parisItem];
      const next = reducer(state, {
        type: 'add',
        id: 'x',
        location: paris,
        units: 'metric',
        weather,
      });
      expect(next).toBe(state);
    });

    it('allows the same place with different units', () => {
      const next = reducer([parisItem], {
        type: 'add',
        id: 'x',
        location: paris,
        units: 'imperial',
        weather,
      });
      expect(next).toHaveLength(2);
    });
  });

  describe('remove', () => {
    it('removes the item with the given id', () => {
      expect(reducer([parisItem, berlinItem], { type: 'remove', id: 'a' })).toEqual([berlinItem]);
    });

    it('leaves the state unchanged for an unknown id', () => {
      const state = [parisItem];
      expect(reducer(state, { type: 'remove', id: 'nope' })).toBe(state);
    });
  });

  describe('refetch', () => {
    it('sets only the target item to loading and clears its error', () => {
      const failed: SavedLocation = { ...parisItem, status: 'error', error: 'Oops' };
      const next = reducer([failed, berlinItem], { type: 'refetchStart', id: 'a' });
      expect(next[0]).toEqual({ ...parisItem, status: 'loading' });
      expect(next[1]).toBe(berlinItem);
    });

    it('stores new weather on success', () => {
      const loading: SavedLocation = { ...parisItem, status: 'loading' };
      const next = reducer([loading], { type: 'refetchSuccess', id: 'a', weather: newWeather });
      expect(next[0]).toEqual({ ...parisItem, weather: newWeather, status: 'success' });
    });

    it('keeps the cached weather on error', () => {
      const loading: SavedLocation = { ...parisItem, status: 'loading' };
      const next = reducer([loading], { type: 'refetchError', id: 'a', error: 'Failed' });
      expect(next[0]).toEqual({ ...parisItem, status: 'error', error: 'Failed' });
    });

    it('leaves the state unchanged when the item was already removed', () => {
      const state = [berlinItem];
      expect(reducer(state, { type: 'refetchSuccess', id: 'a', weather: newWeather })).toBe(state);
    });
  });
});
