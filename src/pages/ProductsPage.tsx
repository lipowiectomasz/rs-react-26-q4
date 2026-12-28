import { ProductList } from '../features/products/ProductList.tsx';

export function ProductsPage() {
  return (
    <section aria-labelledby="products-heading">
      <h2 id="products-heading">Products</h2>
      <ProductList />
    </section>
  );
}
