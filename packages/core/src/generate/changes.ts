import type { Changes, DesignDocument, Preset, PresetVariant } from '../schema';

export function findVariant(preset: Preset, id: string): PresetVariant | undefined {
  return preset.variants.find((variant) => variant.id === id);
}

export function resolveChanges(preset: Preset, document: DesignDocument): Changes {
  const variant = findVariant(preset, document.variantId);
  if (!variant) throw new Error(`${preset.name} has no variant "${document.variantId}"`);
  return {
    ...variant.changes,
    ...document.changes,
    colors: { ...variant.changes.colors, ...document.changes.colors },
  };
}
