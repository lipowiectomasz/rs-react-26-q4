import { Link, Outlet, getRouteApi } from '@tanstack/react-router';
import { Pagination } from '../components/Pagination.tsx';
import { SearchForm } from '../components/SearchForm.tsx';

const listApi = getRouteApi('/characters');

function EmptyAction({ page, search }: { page: number; search?: string }) {
  if (page > 1) {
    return (
      <Link to="/characters" search={{ page: 1, search }}>
        Go to page 1
      </Link>
    );
  }
  if (search) {
    return (
      <Link to="/characters" search={{ page: 1 }}>
        Clear search
      </Link>
    );
  }
  return null;
}

export function List() {
  const { characters, totalPages } = listApi.useLoaderData();
  const { page, search } = listApi.useSearch();

  return (
    <section className="catalog" aria-labelledby="list-heading">
      <h2 id="list-heading">List</h2>
      <SearchForm />
      {characters.length === 0 ? (
        <p>
          Characters not found. <EmptyAction page={page} search={search} />
        </p>
      ) : (
        <>
          <ul>
            {characters.map((character) => (
              <li key={character.id}>
                <Link to="/characters/$id" params={{ id: character.id }} search={{ page, search }}>
                  {character.name}
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={totalPages} search={search} />
        </>
      )}
      <Outlet />
    </section>
  );
}
