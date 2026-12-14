import type { GeoLocation, Units, Weather } from '../types.ts';
import { describeWeather } from '../weatherCodes.ts';

interface WeatherCardProps {
  location: GeoLocation;
  weather: Weather;
  units: Units;
}

export function WeatherCard({ location, weather, units }: WeatherCardProps) {
  const symbol = units === 'imperial' ? '°F' : '°C';
  return (
    <article>
      <h2>{location.name}</h2>
      <p>
        {weather.temperature}
        {symbol}
      </p>
      <p>{describeWeather(weather.code)}</p>
    </article>
  );
}
