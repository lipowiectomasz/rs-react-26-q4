import type { Page } from '@playwright/test';
import { allDetails, pages, smithResults } from './fixtures.ts';

const notFound = { status: 404, json: { error: 'There is nothing here' } };

export async function mockApi(page: Page) {
  await page.route('**/api/character**', async (route) => {
    const url = new URL(route.request().url());
    const detailMatch = /\/character\/(\d+)$/u.exec(url.pathname);

    if (detailMatch) {
      const found = allDetails.find((item) => String(item.id) === detailMatch[1]);
      await route.fulfill(found ? { json: found } : notFound);
      return;
    }

    const name = url.searchParams.get('name');
    const pageNumber = url.searchParams.get('page') ?? '1';

    if (name) {
      const results = name.toLowerCase() === 'smith' && pageNumber === '1' ? smithResults : [];
      await route.fulfill(
        results.length > 0 ? { json: { info: { pages: 1 }, results } } : notFound,
      );
      return;
    }

    const results = pages[pageNumber];
    await route.fulfill(results ? { json: { info: { pages: 2 }, results } } : notFound);
  });
}
