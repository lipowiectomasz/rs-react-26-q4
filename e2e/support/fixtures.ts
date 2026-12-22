const image = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E';

function character(id: number, name: string) {
  return { id, name, status: 'Alive', species: 'Human', image };
}

function details(id: number, name: string) {
  return {
    ...character(id, name),
    gender: 'Male',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
  };
}

export const rick = details(1, 'Rick Sanchez');
export const morty = details(2, 'Morty Smith');
export const summer = details(3, 'Summer Smith');
export const beth = details(4, 'Beth Smith');

export const pages: Record<string, ReturnType<typeof character>[]> = {
  '1': [character(1, 'Rick Sanchez'), character(2, 'Morty Smith')],
  '2': [character(3, 'Summer Smith'), character(4, 'Beth Smith')],
};

export const smithResults = [character(2, 'Morty Smith'), character(3, 'Summer Smith')];

export const allDetails = [rick, morty, summer, beth];
