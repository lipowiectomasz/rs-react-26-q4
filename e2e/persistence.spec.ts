import { expect, test } from './support/test.ts';
import { shop } from './support/shop.ts';

test('the cart survives a page reload', async ({ page }) => {
  const app = shop(page);
  await page.goto('/');
  await app.addToCart('Test Backpack').click();
  await app.addToCart('Test Backpack').click();
  await expect(app.summaryCount).toHaveText('2 items');

  await page.reload();
  await expect(app.summaryCount).toHaveText('2 items');
  await expect(app.summary).toContainText('Total: $200.00');
});
