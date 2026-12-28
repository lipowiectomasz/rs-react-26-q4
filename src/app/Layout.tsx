import { Link, Outlet } from '@tanstack/react-router';
import { CartSummary } from '../features/cart/CartSummary.tsx';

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
          <CartSummary />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
