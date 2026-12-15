import { useCallback } from 'react';
import { SearchBar } from './components/SearchBar.tsx';
import { SearchResults } from './components/SearchResults.tsx';
import { SavedLocations } from './components/SavedLocations.tsx';
import { useWeatherSearch } from './hooks/useWeatherSearch.ts';
import { useLocalStorage } from './hooks/useLocalStorage.ts';
import {
  isSaved,
  parseSavedLocations,
  savedLocationsReducer,
  toSavedWeather,
  type SavedLocationsAction,
} from './state/savedLocations.ts';
import type { SavedLocation } from './types.ts';

export function App() {
  const { state, search } = useWeatherSearch();
  const [saved, setSaved] = useLocalStorage<SavedLocation[]>(
    'weather-dashboard:saved',
    [],
    parseSavedLocations,
  );
  const dispatch = useCallback(
    (action: SavedLocationsAction) => setSaved((prev) => savedLocationsReducer(prev, action)),
    [setSaved],
  );

  function handleSave() {
    if (state.status !== 'success') return;
    dispatch({
      type: 'add',
      id: crypto.randomUUID(),
      location: state.location,
      units: state.units,
      weather: toSavedWeather(state.weather),
    });
  }

  const alreadySaved = state.status === 'success' && isSaved(saved, state.location, state.units);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section>
        <SearchBar onSearch={search} />
      </section>
      <section>
        <SearchResults state={state} isSaved={alreadySaved} onSave={handleSave} />
      </section>
      <section>
        <h2>Saved locations</h2>
        <SavedLocations items={saved} dispatch={dispatch} />
      </section>
    </main>
  );
}
