import { expect, test } from '@playwright/test';
import { mockApi } from './support/mockApi.ts';
import { charactersPage } from './support/charactersPage.ts';
import { pageParam } from './support/url.ts';

test('moves between pages through the URL', async ({ page }) => {
  await mockApi(page);
  const characters = charactersPage(page);
  await characters.goto();
  await expect(characters.characterLink('Rick Sanchez')).toBeVisible();

  await characters.next.click();
  await expect(page).toHaveURL(pageParam(2));
  await expect(characters.characterLink('Summer Smith')).toBeVisible();
  await expect(characters.characterLink('Rick Sanchez')).toBeHidden();

  await characters.previous.click();
  await expect(page).toHaveURL(pageParam(1));
  await expect(characters.characterLink('Rick Sanchez')).toBeVisible();
});
