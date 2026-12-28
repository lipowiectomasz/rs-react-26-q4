import { ProductList } from './features/products/ProductList.tsx';

export function App() {
  return (
    <main>
      <h1>Mini-shop</h1>
      <section aria-labelledby="products-heading">
        <h2 id="products-heading">Products</h2>
        <ProductList />
      </section>
    </main>
  );
}
