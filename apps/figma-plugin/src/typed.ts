/** `Object.entries` that keeps the key type. The cast is safe because the keys come from the record itself. */
export function entriesOf<K extends string, V>(record: Partial<Record<K, V>>): [K, V][] {
  return Object.entries(record) as [K, V][];
}

/** Reads a required entry and says what is missing instead of returning undefined. */
export function need<T>(map: ReadonlyMap<string, T>, key: string, what: string): T {
  const value = map.get(key);
  if (value === undefined) throw new Error(`The design system has no ${what} named "${key}".`);
  return value;
}
