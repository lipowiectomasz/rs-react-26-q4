import { useState, type SubmitEvent } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';

export function SearchForm() {
  const { page, search } = useSearch({ strict: false });
  const navigate = useNavigate();
  const [text, setText] = useState(search ?? '');
  const [syncedSearch, setSyncedSearch] = useState(search);

  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setText(search ?? '');
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = text.trim() || undefined;
    if (next === search && page === 1) return;
    void navigate({ to: '/characters', search: { page: 1, search: next } });
  }

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <label>
          Search characters
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
