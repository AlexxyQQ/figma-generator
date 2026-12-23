import { type Changes, findVariant, type Preset } from '@dsg/core';

/** What each control shows before the user changes it: the variant's setting, else the style's. */
export interface StyleDefaults {
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  density: NonNullable<Changes['density']>;
}

export function styleDefaults(preset: Preset, variantId: string): StyleDefaults {
  const changes = findVariant(preset, variantId)?.changes ?? {};
  return {
    headingFont: changes.headingFont ?? preset.fonts.heading.name,
    bodyFont: changes.bodyFont ?? preset.fonts.body.name,
    monoFont: changes.monoFont ?? preset.fonts.mono.name,
    density: changes.density ?? 'default',
  };
}
