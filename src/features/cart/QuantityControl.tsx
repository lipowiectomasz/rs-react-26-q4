import { useState } from 'react';
import { useAppDispatch } from '../../app/hooks.ts';
import { addItem, setQuantity } from './cartSlice.ts';

interface QuantityControlProps {
  productId: number;
  quantity: number;
  title: string;
}

export function QuantityControl({ productId, quantity, title }: QuantityControlProps) {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState(String(quantity));
  const [syncedQuantity, setSyncedQuantity] = useState(quantity);

  if (quantity !== syncedQuantity) {
    setSyncedQuantity(quantity);
    setDraft(String(quantity));
  }

  function handleChange(value: string) {
    setDraft(value);
    const next = Number(value);
    if (value.trim() !== '' && Number.isInteger(next) && next >= 1) {
      dispatch(setQuantity({ productId, quantity: next }));
    }
  }

  return (
    <fieldset aria-label={`Quantity: ${title}`}>
      <button
        type="button"
        aria-label={`Decrease quantity: ${title}`}
        aria-disabled={quantity <= 1}
        onClick={() => {
          if (quantity > 1) dispatch(setQuantity({ productId, quantity: quantity - 1 }));
        }}
      >
        −
      </button>
      <input
        type="number"
        min={1}
        inputMode="numeric"
        aria-label={`Quantity: ${title}`}
        value={draft}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={() => setDraft(String(quantity))}
      />
      <button
        type="button"
        aria-label={`Increase quantity: ${title}`}
        onClick={() => dispatch(addItem(productId))}
      >
        +
      </button>
    </fieldset>
  );
}
