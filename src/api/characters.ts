import type { CharacterSearch } from '../search/characterSearch.ts';

const API_URL = 'https://rickandmortyapi.com/api/character';
const BAD_DATA = 'The character service returned unexpected data. Try again later.';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharacterPage {
  characters: Character[];
  totalPages: number;
}

export const EMPTY_PAGE: CharacterPage = { characters: [], totalPages: 0 };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.image === 'string'
  );
}

function parseCharacterPage(data: unknown): CharacterPage {
  if (!isRecord(data) || !isRecord(data.info) || !Array.isArray(data.results)) {
    throw new TypeError(BAD_DATA);
  }
  const totalPages = data.info.pages;
  if (typeof totalPages !== 'number') throw new TypeError(BAD_DATA);
  return {
    characters: data.results.filter((item) => isCharacter(item)),
    totalPages,
  };
}

export async function fetchCharacters(
  params: CharacterSearch,
  signal: AbortSignal,
): Promise<CharacterPage> {
  const query = new URLSearchParams({ page: String(params.page) });
  if (params.search) query.set('name', params.search);

  let res: Response;
  try {
    res = await fetch(`${API_URL}?${query.toString()}`, { signal });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error("Can't reach the character service. Check your connection.", { cause: err });
  }

  if (res.status === 404) return EMPTY_PAGE;
  if (!res.ok) {
    throw new Error(
      `The character service is having problems (status ${res.status}). Try again later.`,
    );
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch (err) {
    if (signal.aborted) throw err;
    throw new TypeError(BAD_DATA, { cause: err });
  }
  return parseCharacterPage(data);
}
