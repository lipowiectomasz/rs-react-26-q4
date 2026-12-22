export interface CharacterSearch {
  page: number;
  search?: string;
}

export function parsePage(raw: unknown): number {
  const page = Number(raw);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function validateCharacterSearch(raw: Record<string, unknown>): CharacterSearch {
  const page = parsePage(raw.page);
  const search = typeof raw.search === 'string' ? raw.search.trim() : '';
  return { page, search: search || undefined };
}
