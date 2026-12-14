export type Units = 'metric' | 'imperial';

export interface SearchQuery {
  city: string;
  units: Units;
}
