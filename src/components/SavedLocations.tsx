import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../state/savedLocations.ts';
import type { SavedLocation } from '../types.ts';
import { SavedLocationItem } from './SavedLocationItem.tsx';

interface SavedLocationsProps {
  items: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocations({ items, dispatch }: SavedLocationsProps) {
  if (items.length === 0) return <p>No saved locations yet.</p>;
  return (
    <ul aria-label="Saved locations">
      {items.map((item) => (
        <SavedLocationItem key={item.id} item={item} dispatch={dispatch} />
      ))}
    </ul>
  );
}
