import { expect, test } from '@playwright/test';
import { mockApi } from './support/mockApi.ts';
import { charactersPage } from './support/charactersPage.ts';
import { pageParam } from './support/url.ts';

test('a search resets the page to 1', async ({ page }) => {
  await mockApi(page);
  const characters = charactersPage(page);
  await characters.goto('/characters?page=2');
  await expect(characters.characterLink('Summer Smith')).toBeVisible();

  await characters.searchBox.fill('smith');
  await characters.searchBox.press('Enter');

  await expect(page).toHaveURL(pageParam(1));
  await expect(page).toHaveURL(/[?&]search=smith(&|$)/u);
  await expect(characters.characterLink('Morty Smith')).toBeVisible();
  await expect(characters.characterLink('Beth Smith')).toBeHidden();
});
