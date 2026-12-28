import { useCallback, useRef, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { Link } from '@tanstack/react-router';
import { useAppSelector } from '../app/hooks.ts';
import { useGetProductsQuery } from '../features/products/productsApi.ts';
import { selectCartProductIds } from '../features/cart/cartSelectors.ts';
import { CartLine } from '../features/cart/CartLine.tsx';

export function CartPage() {
  const productIds = useAppSelector(selectCartProductIds, shallowEqual);
  const { isLoading, isError, refetch } = useGetProductsQuery();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [announcement, setAnnouncement] = useState('');

  const handleRemoved = useCallback((title: string) => {
    setAnnouncement(`${title} removed from the cart.`);
    headingRef.current?.focus();
  }, []);

  return (
    <section aria-labelledby="cart-page-heading">
      <h2 id="cart-page-heading" ref={headingRef} tabIndex={-1}>
        Your cart
      </h2>
      <output aria-label="Cart updates">{announcement}</output>
      {productIds.length === 0 && (
        <p>
          Your cart is empty. <Link to="/">Browse products</Link>
        </p>
      )}
      {productIds.length > 0 && isLoading && <p>Loading cart…</p>}
      {productIds.length > 0 && isError && (
        <div role="alert">
          <p>Couldn&apos;t load product details for your cart.</p>
          <button type="button" onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      )}
      {productIds.length > 0 && !isLoading && (
        <ul aria-label="Cart items">
          {productIds.map((id) => (
            <CartLine key={id} productId={id} onRemoved={handleRemoved} />
          ))}
        </ul>
      )}
    </section>
  );
}
