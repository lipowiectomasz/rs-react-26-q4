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

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedWeather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedWeather;
  status: Status;
  error?: string;
}
