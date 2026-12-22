import type { CharacterSearch } from '../search/characterSearch.ts';
import {
  STATUSES,
  type Character,
  type CharacterDetails,
  type CharacterPage,
  GENDERS,
} from './types.ts';

const API_URL = 'https://rickandmortyapi.com/api/character';
const BAD_DATA = 'The character service returned unexpected data. Try again later.';

export const EMPTY_PAGE: CharacterPage = Object.freeze({ characters: [], totalPages: 0 });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    STATUSES.some((status) => status === value.status) &&
    typeof value.species === 'string' &&
    typeof value.image === 'string'
  );
}

function nameOf(value: unknown): string | undefined {
  return isRecord(value) && typeof value.name === 'string' ? value.name : undefined;
}

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error("Can't reach the character service. Check your connection.", { cause: err });
  }

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(
      `The character service is having problems (status ${res.status}). Try again later.`,
    );
  }

  try {
    const data: unknown = await res.json();
    return data;
  } catch (err) {
    if (signal.aborted) throw err;
    throw new TypeError(BAD_DATA, { cause: err });
  }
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

function parseCharacterDetails(data: unknown): CharacterDetails {
  if (!isRecord(data) || !isCharacter(data)) throw new TypeError(BAD_DATA);
  const gender = GENDERS.find((g) => g === data.gender);
  const origin = nameOf(data.origin);
  const location = nameOf(data.location);
  if (gender === undefined || origin === undefined || location === undefined) {
    throw new TypeError(BAD_DATA);
  }
  return {
    id: data.id,
    name: data.name,
    status: data.status,
    species: data.species,
    image: data.image,
    gender,
    origin,
    location,
  };
}

export async function fetchCharacters(
  params: CharacterSearch,
  signal: AbortSignal,
): Promise<CharacterPage> {
  const query = new URLSearchParams({ page: String(params.page) });
  if (params.search) query.set('name', params.search);
  const data = await getJson(`${API_URL}?${query.toString()}`, signal);
  return data === null ? EMPTY_PAGE : parseCharacterPage(data);
}

export async function fetchCharacter(
  id: number,
  signal: AbortSignal,
): Promise<CharacterDetails | null> {
  const data = await getJson(`${API_URL}/${id}`, signal);
  return data === null ? null : parseCharacterDetails(data);
}
