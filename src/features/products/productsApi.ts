import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Product } from './types.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.title === 'string' &&
    typeof value.price === 'number' &&
    typeof value.image === 'string'
  );
}

export function parseProducts(raw: unknown): Product[] {
  if (!Array.isArray(raw)) {
    throw new TypeError('The product service returned unexpected data.');
  }
  return raw.filter((item) => isProduct(item));
}

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://fakestoreapi.com/' }),
  endpoints: (build) => ({
    getProducts: build.query<Product[], void>({
      query: () => 'products',
      transformResponse: (raw: unknown) => parseProducts(raw),
    }),
  }),
});

export const { useGetProductsQuery } = productsApi;
