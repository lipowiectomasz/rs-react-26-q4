import { useAppDispatch, useAppSelector } from '../../app/hooks.ts';
import { formatPrice } from '../../format.ts';
import { selectProductById, selectProductsFailed, selectQuantityById } from './cartSelectors.ts';
import { removeItem } from './cartSlice.ts';
import { QuantityControl } from './QuantityControl.tsx';

interface CartLineProps {
  productId: number;
  onRemoved: (title: string) => void;
}

export function CartLine({ productId, onRemoved }: CartLineProps) {
  const dispatch = useAppDispatch();
  const quantity = useAppSelector((state) => selectQuantityById(state, productId));
  const product = useAppSelector((state) => selectProductById(state, productId));
  const failed = useAppSelector(selectProductsFailed);

  const title = product?.title ?? (failed ? `Product #${productId}` : 'Unavailable product');

  function remove() {
    dispatch(removeItem(productId));
    onRemoved(title);
  }

  return (
    <li>
      <article aria-label={title}>
        <h3>{title}</h3>
        {product ? (
          <>
            <p>{formatPrice(product.price)} each</p>
            <QuantityControl productId={productId} quantity={quantity} title={title} />
            <p>Line total: {formatPrice(product.price * quantity)}</p>
          </>
        ) : (
          <p>
            {failed
              ? 'Product details could not be loaded.'
              : 'This product is no longer available.'}
          </p>
        )}
        <button type="button" aria-label={`Remove: ${title}`} onClick={remove}>
          Remove
        </button>
      </article>
    </li>
  );
}
