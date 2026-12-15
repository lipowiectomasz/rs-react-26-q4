import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage.ts';
import {
  parseSavedLocations,
  savedLocationsReducer,
  type SavedLocationsAction,
} from '../state/savedLocations.ts';
import type { SavedLocation } from '../types.ts';

export function useSavedLocations() {
  const [saved, setSaved] = useLocalStorage<SavedLocation[]>(
    'weather-dashboard:saved',
    [],
    parseSavedLocations,
  );
  const dispatch = useCallback(
    (action: SavedLocationsAction) => setSaved((prev) => savedLocationsReducer(prev, action)),
    [setSaved],
  );
  return { saved, dispatch };
}
