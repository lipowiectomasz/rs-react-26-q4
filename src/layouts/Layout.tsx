import { Link, Outlet } from '@tanstack/react-router';

const Layout = () => (
  <>
    <header>
      <nav aria-label="Main">
        <Link to="/characters">List</Link>
        <Link to="/about">About</Link>
      </nav>
    </header>
    <main>
      <Outlet />
    </main>
  </>
);

export default Layout;
