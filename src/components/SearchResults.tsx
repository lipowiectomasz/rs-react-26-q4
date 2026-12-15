import type { SearchState } from '../types.ts';
import { WeatherCard } from './WeatherCard.tsx';

interface SearchResultsProps {
  state: SearchState;
}

export function SearchResults({ state }: SearchResultsProps) {
  switch (state.status) {
    case 'idle':
      return <p>Search for a city to see weather</p>;
    case 'loading':
      return <output>Loading…</output>;
    case 'error':
      return <p role="alert">{state.error}</p>;
    case 'success':
      return <WeatherCard location={state.location} weather={state.weather} units={state.units} />;
    default: {
      const unhandled: never = state;
      return unhandled;
    }
  }
}
