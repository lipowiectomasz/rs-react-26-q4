import { Link, Outlet, useMatch } from '@tanstack/react-router';
import { SearchForm } from '../components/SearchForm.tsx';

export function Layout() {
  const onCharacters = useMatch({ from: '/characters', shouldThrow: false });
  return (
    <>
      <header>
        <nav aria-label="Main">
          <Link to="/characters" search={{ page: 1 }}>
            List
          </Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        {onCharacters && <SearchForm />}
        <Outlet />
      </main>
    </>
  );
}
