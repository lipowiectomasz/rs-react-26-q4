import { type SubmitEvent, useState } from 'react';
import type { SearchQuery, Units } from '../types.ts';

interface SearchBarProps {
  onSearch: (query: SearchQuery) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch({ city: trimmed, units });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        City
        <input
          placeholder="City"
          name="city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </label>
      <label>
        Units
        <select
          name="units"
          value={units}
          onChange={(e) => setUnits(e.target.value === 'imperial' ? 'imperial' : 'metric')}
        >
          <option value="metric">Metric (C)</option>
          <option value="imperial">Imperial (F)</option>
        </select>
      </label>
      <button type="submit">Search</button>
    </form>
  );
}
