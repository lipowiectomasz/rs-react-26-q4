import { Link, Outlet } from '@tanstack/react-router';

const Layout = () => (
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
      <Outlet />
    </main>
  </>
);

export default Layout;
