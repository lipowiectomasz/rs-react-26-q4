import { expect, test } from './support/test.ts';
import { shop } from './support/shop.ts';

test('the cart summary keeps its state across navigation', async ({ page }) => {
  const app = shop(page);
  await page.goto('/');
  await app.addToCart('Test Backpack').click();
  await expect(app.summaryCount).toHaveText('1 item');

  await app.viewCart.click();
  await expect(page).toHaveURL(/\/cart$/u);
  await expect(app.summaryCount).toHaveText('1 item');

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Products' })
    .click();
  await expect(app.inCart('Test Backpack')).toHaveText('In cart: 1');
});
