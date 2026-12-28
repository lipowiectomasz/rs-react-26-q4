import { useAppSelector } from '../../app/hooks.ts';
import { selectQuantityById } from './cartSelectors.ts';

export function InCartQuantity({ productId }: { productId: number }) {
  const quantity = useAppSelector((state) => selectQuantityById(state, productId));
  if (quantity === 0) return null;
  return <p>In cart: {quantity}</p>;
}
