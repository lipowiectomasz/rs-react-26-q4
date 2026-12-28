import { expect, test } from './support/test.ts';
import { shop } from './support/shop.ts';

test.use({ colorScheme: 'light' });

test('the theme toggles and survives a reload', async ({ page }) => {
  const app = shop(page);
  await page.goto('/');
  const body = page.locator('body');
  await expect(body).toHaveCSS('background-color', 'rgb(245, 247, 250)');
  await expect(app.themeToggle).toHaveText('Switch to dark mode');

  await app.themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(body).toHaveCSS('background-color', 'rgb(17, 24, 39)');
  await expect(app.themeToggle).toHaveText('Switch to light mode');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(body).toHaveCSS('background-color', 'rgb(17, 24, 39)');
});
