import {
  type Changes,
  type DesignDocument,
  DOCUMENT_VERSION,
  findVariant,
  type Preset,
  type PresetVariant,
} from '@dsg/core';
import { findPreset } from '@dsg/presets';

export function createDocument(preset: Preset, variant: PresetVariant): DesignDocument {
  return {
    schemaVersion: DOCUMENT_VERSION,
    name: variant.id === preset.variants[0].id ? preset.name : `${preset.name} ${variant.name}`,
    presetId: preset.id,
    variantId: variant.id,
    presetVersion: preset.version,
    changes: {},
  };
}

/** Links and saved designs can name a style or variant that this version does not have. */
export function canOpen(document: DesignDocument): boolean {
  const preset = findPreset(document.presetId);
  return preset !== undefined && findVariant(preset, document.variantId) !== undefined;
}

/** Every place in `Changes` a value can live, as a list of keys. Record keys accept any string. */
type PathsOf<T> = T extends object
  ? { [K in keyof T & string]-?: [K] | [K, ...PathsOf<NonNullable<T[K]>>] }[keyof T & string]
  : never;

export type ChangePath = PathsOf<Changes>;

/** The type stored at a path. */
export type ChangeValue<T, P extends readonly string[]> = P extends readonly [
  infer Key,
  ...infer Rest extends string[],
]
  ? Key extends keyof NonNullable<T>
    ? ChangeValue<NonNullable<T>[Key], Rest>
    : never
  : T;

export type SetChange = <const P extends ChangePath>(
  path: P,
  value: ChangeValue<Changes, P> | undefined,
  mergeKey?: string,
) => void;

export function changeAt<const P extends ChangePath>(
  changes: Changes,
  path: P,
): ChangeValue<Changes, P> | undefined {
  let node: unknown = changes;
  for (const key of path) {
    if (!isRecord(node)) return undefined;
    node = node[key];
  }
  return node as ChangeValue<Changes, P> | undefined;
}

/** Returns a new document with the value at `path` set, or removed when `value` is undefined. */
export function withChange<const P extends ChangePath>(
  document: DesignDocument,
  path: P,
  value: ChangeValue<Changes, P> | undefined,
): DesignDocument {
  const changes = (setIn(document.changes, path, value) ?? {}) as Changes;
  return { ...document, changes };
}

/** Removes whole groups of settings, such as everything in one section. */
export function withoutKeys(document: DesignDocument, keys: readonly (keyof Changes)[]) {
  const changes: Changes = { ...document.changes };
  for (const key of keys) delete changes[key];
  return { ...document, changes };
}

/** Sets or removes one value and drops any object it leaves empty, so share links stay short. */
function setIn(node: unknown, path: readonly string[], value: unknown): unknown {
  const [key, ...rest] = path;
  if (key === undefined) return value;
  const current = isRecord(node) ? node : {};
  const child = setIn(current[key], rest, value);
  const next = { ...current };
  if (child === undefined) delete next[key];
  else next[key] = child;
  return Object.keys(next).length > 0 ? next : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function withFixedContrast(document: DesignDocument, fixed: boolean): DesignDocument {
  const changes: Changes = { ...document.changes };
  if (fixed) changes.fixContrast = true;
  else delete changes.fixContrast;
  return { ...document, changes };
}

export function withoutChanges(document: DesignDocument): DesignDocument {
  return { ...document, changes: {} };
}
