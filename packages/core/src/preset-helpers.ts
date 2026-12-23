import type { ScaleStep } from './schema';

/** Short way to write a scale in a preset: `steps([['sm', 8], ['md', 12]])`. */
export function steps<T>(entries: readonly (readonly [id: string, value: T])[]): ScaleStep<T>[] {
  return entries.map(([id, value]) => ({ id, label: id, value }));
}

/** For styles whose steps already have the same names as the roles. */
export function sameNames<Name extends string>(names: readonly Name[]): Record<Name, Name> {
  return Object.fromEntries(names.map((name) => [name, name])) as Record<Name, Name>;
}
