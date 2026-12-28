import { useGetProductsQuery } from './productsApi.ts';
import { ProductCard } from './ProductCard.tsx';

export function ProductList() {
  const { data, isLoading, isError, refetch } = useGetProductsQuery();

  if (isLoading) return <output>Loading products…</output>;

  if (isError || !data) {
    return (
      <div role="alert">
        <p>Couldn&apos;t load products.</p>
        <button type="button" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <ul aria-label="Products">
      {data.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </ul>
  );
}
