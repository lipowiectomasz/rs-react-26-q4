import { useEffect, useState } from 'react';
import { fetchWeather, geocodeCity } from '../api/openMeteo.ts';
import type { SearchQuery, SearchState } from '../types.ts';

export function useWeatherSearch() {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [state, setState] = useState<SearchState>({ status: 'idle' });

  useEffect(() => {
    if (!query) return;
    const { city, units } = query;
    const controller = new AbortController();

    geocodeCity(city, controller.signal)
      .then((location) =>
        fetchWeather(location, units, controller.signal).then((weather) =>
          setState({ status: 'success', location, weather, units }),
        ),
      )
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: 'error',
          error: err instanceof Error ? err.message : 'Something went wrong.',
        });
      });

    return () => controller.abort();
  }, [query]);

  function search(next: SearchQuery) {
    const same = next.city === query?.city && next.units === query?.units;
    if (same && state.status !== 'error') return;
    setState({ status: 'loading' });
    setQuery(next);
  }

  return { state, search };
}
