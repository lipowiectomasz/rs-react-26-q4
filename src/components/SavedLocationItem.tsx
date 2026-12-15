import { useEffect, type Dispatch } from 'react';
import { fetchWeather } from '../api/openMeteo.ts';
import { toSavedWeather, type SavedLocationsAction } from '../state/savedLocations.ts';
import type { GeoLocation, SavedLocation, Units } from '../types.ts';
import { describeWeather } from '../weatherCodes.ts';
import { formatTemperature } from '../format.ts';

interface SavedLocationItemProps {
  item: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

function refetchItem(
  target: { id: string; location: GeoLocation; units: Units },
  dispatch: Dispatch<SavedLocationsAction>,
  signal: AbortSignal,
) {
  fetchWeather(target.location, target.units, signal)
    .then((weather) =>
      dispatch({ type: 'refetchSuccess', id: target.id, weather: toSavedWeather(weather) }),
    )
    .catch((err: unknown) => {
      if (signal.aborted) return;
      dispatch({
        type: 'refetchError',
        id: target.id,
        error: err instanceof Error ? err.message : 'Something went wrong.',
      });
    });
}

export function SavedLocationItem({ item, dispatch }: SavedLocationItemProps) {
  const { id, name, latitude, longitude, units, status } = item;

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    refetchItem(
      { id, location: { name, latitude, longitude }, units },
      dispatch,
      controller.signal,
    );
    return () => controller.abort();
  }, [id, name, latitude, longitude, units, status, dispatch]);

  const label = `${item.name} (${item.units})`;

  return (
    <li>
      <h3>{label}</h3>
      {item.weather && (
        <p>
          {formatTemperature(item.weather.tempC, item.units)}, {describeWeather(item.weather.code)}
        </p>
      )}
      {item.status === 'loading' && <output>Refreshing…</output>}
      {item.status === 'error' && <p role="alert">{item.error}</p>}
      <button
        type="button"
        aria-label={`Refetch ${label}`}
        disabled={item.status === 'loading'}
        onClick={() => dispatch({ type: 'refetchStart', id: item.id })}
      >
        Refetch
      </button>
      <button
        type="button"
        aria-label={`Remove ${label}`}
        onClick={() => dispatch({ type: 'remove', id: item.id })}
      >
        Remove
      </button>
    </li>
  );
}
