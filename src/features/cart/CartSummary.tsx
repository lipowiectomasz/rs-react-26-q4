import { Link } from '@tanstack/react-router';
import { useAppSelector } from '../../app/hooks.ts';
import { useGetProductsQuery } from '../products/productsApi.ts';
import { selectCartTotal, selectItemCount } from './cartSelectors.ts';
import { formatPrice } from '../../format.ts';

function itemsText(count: number): string {
  if (count === 0) return 'Your cart is empty';
  return count === 1 ? '1 item' : `${count} items`;
}

function useTotalText(count: number): string | null {
  const total = useAppSelector(selectCartTotal);
  const { isError } = useGetProductsQuery();
  if (count === 0) return null;
  if (isError) return 'Total unavailable';
  if (!total) return 'Calculating total…';
  const missing = total.missingIds.length;
  const note = missing > 0 ? ` (${missing} unavailable)` : '';
  return `Total: ${formatPrice(total.amount)}${note}`;
}

export function CartSummary() {
  const count = useAppSelector(selectItemCount);
  const totalText = useTotalText(count);

  return (
    <section aria-labelledby="cart-summary-heading">
      <h2 id="cart-summary-heading">Cart</h2>
      <output aria-label="Cart items">{itemsText(count)}</output>
      {totalText && <p>{totalText}</p>}
      <Link to="/cart">View cart</Link>
    </section>
  );
}
