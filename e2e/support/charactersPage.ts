import type { Page } from '@playwright/test';

export function charactersPage(page: Page) {
  const pagination = page.getByRole('navigation', { name: 'Pagination' });
  return {
    goto: (path = '/characters?page=1') => page.goto(path),
    searchBox: page.getByRole('searchbox', { name: 'Search characters' }),
    list: page.getByRole('region', { name: 'List' }),
    characterLink: (name: string) => page.getByRole('link', { name, exact: true }),
    detail: (name: string) => page.getByRole('region', { name, exact: true }),
    closeDetail: (name: string) =>
      page.getByRole('region', { name, exact: true }).getByRole('link', { name: 'Close' }),
    next: pagination.getByRole('link', { name: 'Next' }),
    previous: pagination.getByRole('link', { name: 'Previous' }),
  };
}
