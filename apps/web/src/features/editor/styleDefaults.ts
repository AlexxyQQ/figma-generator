import { type Changes, findVariant, type Preset } from '@dsg/core';

/** What each control shows before the user changes it: the variant's setting, else the style's. */
export interface StyleDefaults {
  brand: string;
  headingFont: string;
  bodyFont: string;
  density: NonNullable<Changes['density']>;
}

export function styleDefaults(preset: Preset, variantId: string): StyleDefaults {
  const changes = findVariant(preset, variantId)?.changes ?? {};
  const seed = preset.seeds.brand;
  return {
    brand: changes.colors?.brand ?? (typeof seed === 'string' ? seed : '#000000'),
    headingFont: changes.headingFont ?? preset.fonts.heading,
    bodyFont: changes.bodyFont ?? preset.fonts.body,
    density: changes.density ?? 'default',
  };
}
