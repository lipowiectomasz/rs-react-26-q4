import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

function readStorage<T>(key: string, initial: T, parse: (raw: unknown) => T | null): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return initial;
    const data: unknown = JSON.parse(raw);
    return parse(data) ?? initial;
  } catch {
    return initial;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function useLocalStorage<T>(
  key: string,
  initial: T,
  parse: (raw: unknown) => T | null,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStorage(key, initial, parse));

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
