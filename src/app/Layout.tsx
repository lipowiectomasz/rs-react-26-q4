import { Link, Outlet } from '@tanstack/react-router';
import { CartSummary } from '../features/cart/CartSummary.tsx';
import { ThemeToggle } from '../theme/ThemeToggle.tsx';

export function Layout() {
  return (
    <>
      <header>
        <div className="header-inner">
          <h1>Mini-shop</h1>
          <nav aria-label="Main">
            <Link to="/">Products</Link>
            <Link to="/cart">Cart</Link>
          </nav>
          <ThemeToggle />
          <CartSummary />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
