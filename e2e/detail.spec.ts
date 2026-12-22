import { expect, test } from '@playwright/test';
import { mockApi } from './support/mockApi.ts';
import { charactersPage } from './support/charactersPage.ts';

test('opens a detail beside the list and closes it', async ({ page }) => {
  await mockApi(page);
  const characters = charactersPage(page);
  await characters.goto();

  await characters.characterLink('Rick Sanchez').click();
  await expect(page).toHaveURL(/\/characters\/1\?/u);

  const detail = characters.list.getByRole('region', { name: 'Rick Sanchez' });
  await expect(detail).toBeVisible();
  await expect(detail.getByText('Earth (C-137)')).toBeVisible();

  await characters.closeDetail('Rick Sanchez').click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(characters.detail('Rick Sanchez')).toBeHidden();
  await expect(characters.characterLink('Rick Sanchez')).toBeVisible();
});
