import {
  type Changes,
  type CornerOption,
  type DensityOption,
  type DesignDocument,
  findVariant,
  type Preset,
  type PresetVariant,
  type ShadowOption,
} from '@dsg/core';
import { findPreset } from '@dsg/presets';

export function createDocument(preset: Preset, variant: PresetVariant): DesignDocument {
  return {
    schemaVersion: 1,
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

export type ChangeKey = 'brand' | 'headingFont' | 'bodyFont' | 'corners' | 'density' | 'shadows';

export interface ChangeValues {
  brand: string;
  headingFont: string;
  bodyFont: string;
  corners: CornerOption;
  density: DensityOption;
  shadows: ShadowOption;
}

/** Returns a new document with one setting changed, or removed when `value` is undefined. */
export function withChange<K extends ChangeKey>(
  document: DesignDocument,
  key: K,
  value: ChangeValues[K] | undefined,
): DesignDocument {
  const changes: Changes = { ...document.changes };
  if (key === 'brand') {
    const { brand: _removed, ...otherColors } = changes.colors ?? {};
    const colors = value === undefined ? otherColors : { ...otherColors, brand: value as string };
    if (Object.keys(colors).length > 0) changes.colors = colors;
    else delete changes.colors;
  } else if (value === undefined) {
    delete changes[key as Exclude<ChangeKey, 'brand'>];
  } else {
    Object.assign(changes, { [key]: value });
  }
  return { ...document, changes };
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

export function currentValue<K extends ChangeKey>(
  changes: Changes,
  key: K,
): ChangeValues[K] | undefined {
  const value =
    key === 'brand' ? changes.colors?.brand : changes[key as Exclude<ChangeKey, 'brand'>];
  return value as ChangeValues[K] | undefined;
}
