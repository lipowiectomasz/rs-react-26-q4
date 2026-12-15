import type { GeoLocation, Units, Weather } from '../types.ts';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const BAD_DATA = 'The weather service returned unexpected data. Try again later.';

interface GeocodingResponse {
  results?: { name?: string; latitude?: number; longitude?: number }[];
}

interface ForecastResponse {
  current?: { temperature_2m?: number; weather_code?: number };
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (signal.aborted) throw err;
    throw new Error("Can't reach the weather service. Check your connection.", { cause: err });
  }
  if (!res.ok) {
    throw new Error('The weather service is having problems. Try again later.');
  }
  try {
    return (await res.json()) as T;
  } catch (err) {
    if (signal.aborted) throw err;
    throw new TypeError(BAD_DATA, { cause: err });
  }
}

export async function geocodeCity(city: string, signal: AbortSignal): Promise<GeoLocation> {
  const params = new URLSearchParams({ name: city, count: '1' });
  const data = await getJson<GeocodingResponse>(`${GEO_URL}?${params}`, signal);
  const first = data.results?.[0];
  if (!first) throw new Error(`City "${city}" not found. Check the spelling.`);
  if (typeof first.latitude !== 'number' || typeof first.longitude !== 'number') {
    throw new TypeError(BAD_DATA);
  }
  return { name: first.name ?? city, latitude: first.latitude, longitude: first.longitude };
}

export async function fetchWeather(
  location: GeoLocation,
  units: Units,
  signal: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,weather_code',
  });
  if (units === 'imperial') params.set('temperature_unit', 'fahrenheit');

  const data = await getJson<ForecastResponse>(`${WEATHER_URL}?${params}`, signal);
  const temp = data.current?.temperature_2m;
  const code = data.current?.weather_code;
  if (typeof temp !== 'number' || typeof code !== 'number') {
    throw new TypeError(BAD_DATA);
  }
  return { temperature: temp, code, fetchedAt: Date.now() };
}
