import { useState } from 'react';
import { SearchBar } from './components/SearchBar.tsx';
import { SearchResults } from './components/SearchResults.tsx';
import { SavedLocations } from './components/SavedLocations.tsx';
import { useWeatherSearch } from './hooks/useWeatherSearch.ts';
import { isSaved, toSavedWeather } from './state/savedLocations.ts';
import { useSavedLocations } from './hooks/useSavedLocations.ts';
import { SectionBoundary } from './components/ErrorBoundary.tsx';
import { CrashTest } from './components/CrashTest.tsx';

export function App() {
  const { state, search } = useWeatherSearch();
  const { saved, dispatch } = useSavedLocations();
  const [crash, setCrash] = useState(false);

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
        <SectionBoundary onReset={() => setCrash(false)}>
          <CrashTest crash={crash} />
          <SearchResults state={state} isSaved={alreadySaved} onSave={handleSave} />
        </SectionBoundary>
        <button type="button" onClick={() => setCrash(true)}>
          Throw test error
        </button>
      </section>
      <section>
        <h2>Saved locations</h2>
        <SectionBoundary>
          <SavedLocations items={saved} dispatch={dispatch} />
        </SectionBoundary>
      </section>
    </main>
  );
}
