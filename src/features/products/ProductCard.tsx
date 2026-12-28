import { useAppDispatch } from '../../app/hooks.ts';
import { addItem } from '../cart/cartSlice.ts';
import { InCartQuantity } from '../cart/InCartQuantity.tsx';
import { formatPrice } from '../../format.ts';
import type { Product } from './types.ts';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const headingId = `product-${product.id}`;
  return (
    <li>
      <article aria-labelledby={headingId}>
        <img src={product.image} alt="" width={120} height={120} />
        <h3 id={headingId}>{product.title}</h3>
        <p>{formatPrice(product.price)}</p>
        <InCartQuantity productId={product.id} />
        <button
          type="button"
          aria-label={`Add to cart: ${product.title}`}
          onClick={() => dispatch(addItem(product.id))}
        >
          Add to cart
        </button>
      </article>
    </li>
  );
}
