import type { GeoLocation, Units, Weather } from '../types.ts';
import { describeWeather } from '../weatherCodes.ts';
import { formatTemperature } from '../format.ts';

interface WeatherCardProps {
  location: GeoLocation;
  weather: Weather;
  units: Units;
}

export function WeatherCard({ location, weather, units }: WeatherCardProps) {
  return (
    <article>
      <h2>{location.name}</h2>
      <p>{formatTemperature(weather.temperature, units)}</p>
      <p>{describeWeather(weather.code)}</p>
    </article>
  );
}
