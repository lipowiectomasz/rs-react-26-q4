import { expect, test } from './support/test.ts';
import { shop } from './support/shop.ts';

test('adding products updates the cart summary', async ({ page }) => {
  const app = shop(page);
  await page.goto('/');
  await app.addToCart('Test Backpack').click();
  await app.addToCart('Test Shirt').click();
  await expect(app.summaryCount).toHaveText('2 items');
  await expect(app.summary).toContainText('Total: $120.00');
});

test('changing the quantity on the cart page updates the total', async ({ page }) => {
  const app = shop(page);
  await page.goto('/');
  await app.addToCart('Test Backpack').click();
  await app.viewCart.click();

  await app.increase('Test Backpack').click();
  await expect(app.summaryCount).toHaveText('2 items');

  await app.quantity('Test Backpack').fill('5');
  await expect(app.summaryCount).toHaveText('5 items');
  await expect(app.summary).toContainText('Total: $500.00');
});

test('removing the last item shows an empty cart', async ({ page }) => {
  const app = shop(page);
  await page.goto('/');
  await app.addToCart('Test Shirt').click();
  await app.viewCart.click();
  await app.remove('Test Shirt').click();
  await expect(app.cartPage).toContainText('Your cart is empty');
  await expect(app.summaryCount).toHaveText('Your cart is empty');
});
