import { test as base, expect } from '@playwright/test';
import { products } from './fixtures.ts';

export const test = base.extend<{ stubApi: void }>({
  stubApi: [
    async ({ page }, runTest) => {
      await page.route('https://fakestoreapi.com/products**', (route) =>
        route.fulfill({ json: products }),
      );
      await runTest();
    },
    { auto: true },
  ],
});

export { expect };
