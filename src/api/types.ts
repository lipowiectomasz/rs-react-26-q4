export const STATUSES = ['Alive', 'Dead', 'unknown'] as const;
export type CharacterStatus = (typeof STATUSES)[number];

export const GENDERS = ['Female', 'Male', 'Genderless', 'unknown'] as const;
export type CharacterGender = (typeof GENDERS)[number];

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  image: string;
}

export interface CharacterDetails extends Character {
  gender: CharacterGender;
  origin: string;
  location: string;
}

export interface CharacterPage {
  readonly characters: readonly Character[];
  readonly totalPages: number;
}
