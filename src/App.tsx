import { SearchBar } from './components/SearchBar.tsx';
import { useState } from 'react';
import type { SearchQuery } from './types.ts';

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section>
        <SearchBar onSearch={setQuery} />
      </section>
      <section>
        {query ? (
          <p>
            Searching {query.city} ({query.units}...
          </p>
        ) : (
          <p>Search for a city to see weather</p>
        )}
      </section>
    </main>
  );
}
