import { expect, test } from '@playwright/test';
import { mockApi } from './support/mockApi.ts';
import { charactersPage } from './support/charactersPage.ts';
import { pageParam } from './support/url.ts';

test('Back returns to the previous page of the list', async ({ page }) => {
  await mockApi(page);
  const characters = charactersPage(page);
  await characters.goto();
  await characters.next.click();
  await expect(characters.characterLink('Summer Smith')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(pageParam(1));
  await expect(characters.characterLink('Rick Sanchez')).toBeVisible();
});

test('a nested URL works on a direct visit and after reload', async ({ page }) => {
  await mockApi(page);
  const characters = charactersPage(page);
  await characters.goto('/characters/1?page=2');
  await expect(characters.detail('Rick Sanchez')).toBeVisible();
  await expect(characters.characterLink('Summer Smith')).toBeVisible();

  await page.reload();
  await expect(characters.detail('Rick Sanchez')).toBeVisible();
  await expect(characters.characterLink('Summer Smith')).toBeVisible();
});

test('an unknown URL shows the 404 page with a way back', async ({ page }) => {
  await mockApi(page);
  await page.goto('/nope');
  await expect(page.getByRole('heading', { name: 'Not found' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to the character list' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});
