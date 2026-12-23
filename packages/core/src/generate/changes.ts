import type { Changes, DesignDocument, Preset, PresetVariant } from '../schema';

export function findVariant(preset: Preset, id: string): PresetVariant | undefined {
  return preset.variants.find((variant) => variant.id === id);
}

type Overrides<T> = Record<string, T> | undefined;

/**
 * Reads an override by id. Ids come from share links, so only the map's own entries count:
 * "constructor" or "__proto__" must never reach an object's built-in members.
 */
export function ownOverride<T>(overrides: Overrides<T>, id: string): T | undefined {
  return overrides !== undefined && Object.hasOwn(overrides, id) ? overrides[id] : undefined;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Merges per id and then per field, so changing one field keeps the variant's other fields. */
function mergeOverrides(first: Overrides<unknown>, second: Overrides<unknown>): Overrides<unknown> {
  if (first === undefined || second === undefined) return second ?? first;
  let merged = { ...first };
  for (const [id, value] of Object.entries(second)) {
    const current = ownOverride(first, id);
    merged = {
      ...merged,
      [id]: isRecord(current) && isRecord(value) ? { ...current, ...value } : value,
    };
  }
  return merged;
}

function mergeGroup<T extends { overrides?: Overrides<unknown> }>(
  first: T | undefined,
  second: T | undefined,
): T | undefined {
  if (first === undefined || second === undefined) return second ?? first;
  const overrides = mergeOverrides(first.overrides, second.overrides);
  return { ...first, ...second, ...(overrides && { overrides }) };
}

/** Order of precedence, weakest first: the variant, then the user's global settings, then single overrides. */
export function resolveChanges(preset: Preset, document: DesignDocument): Changes {
  const variant = findVariant(preset, document.variantId);
  if (!variant) throw new Error(`${preset.name} has no variant "${document.variantId}"`);
  const { changes: own } = document;
  const { changes: base } = variant;
  return {
    ...base,
    ...own,
    colors: { ...base.colors, ...own.colors },
    typography: mergeGroup(base.typography, own.typography),
    spacing: mergeGroup(base.spacing, own.spacing),
    layout: mergeGroup(base.layout, own.layout),
    radius: mergeGroup(base.radius, own.radius),
  };
}
