import type { GeoLocation, SavedLocation, SavedWeather, Status, Units, Weather } from '../types.ts';

export type SavedLocationsAction =
  | { type: 'add'; id: string; location: GeoLocation; units: Units; weather: SavedWeather }
  | { type: 'remove'; id: string }
  | { type: 'refetchStart'; id: string }
  | { type: 'refetchSuccess'; id: string; weather: SavedWeather }
  | { type: 'refetchError'; id: string; error: string };

function updateItem(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  if (!state.some((item) => item.id === id)) return state;
  return state.map((item) => (item.id === id ? update(item) : item));
}

type AddAction = Extract<SavedLocationsAction, { type: 'add' }>;

function addItem(state: SavedLocation[], action: AddAction): SavedLocation[] {
  const { location, units } = action;
  if (isSaved(state, location, units)) return state;
  return [
    ...state,
    {
      id: action.id,
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      units,
      weather: action.weather,
      status: 'success',
    },
  ];
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      return addItem(state, action);
    }
    case 'remove':
      if (!state.some((item) => item.id === action.id)) return state;
      return state.filter((item) => item.id !== action.id);
    case 'refetchStart':
      return updateItem(state, action.id, ({ error: _error, ...rest }) => ({
        ...rest,
        status: 'loading',
      }));
    case 'refetchSuccess':
      return updateItem(state, action.id, ({ error: _error, ...rest }) => ({
        ...rest,
        status: 'success',
        weather: action.weather,
      }));
    case 'refetchError':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'error',
        error: action.error,
      }));
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
}

export function isSaved(state: SavedLocation[], location: GeoLocation, units: Units): boolean {
  return state.some(
    (item) =>
      item.latitude === location.latitude &&
      item.longitude === location.longitude &&
      item.units === units,
  );
}

export function toSavedWeather(weather: Weather): SavedWeather {
  return { tempC: weather.temperature, code: weather.code, fetchedAt: weather.fetchedAt };
}

const STATUSES: Status[] = ['idle', 'loading', 'success', 'error'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedWeather(value: unknown): value is SavedWeather {
  return (
    isRecord(value) &&
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    typeof value.fetchedAt === 'number'
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    (value.units === 'metric' || value.units === 'imperial') &&
    STATUSES.some((status) => status === value.status) &&
    (value.weather === undefined || isSavedWeather(value.weather)) &&
    (value.error === undefined || typeof value.error === 'string')
  );
}

export function parseSavedLocations(raw: unknown): SavedLocation[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  return raw.filter((item) => {
    if (!isSavedLocation(item) || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
