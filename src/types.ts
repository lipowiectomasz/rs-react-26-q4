export type Units = 'metric' | 'imperial';

export interface SearchQuery {
  city: string;
  units: Units;
}

export interface GeoLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Weather {
  temperature: number;
  code: number;
  fetchedAt: number;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; location: GeoLocation; weather: Weather; units: Units }
  | { status: 'error'; error: string };
