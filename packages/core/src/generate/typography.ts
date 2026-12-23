import type { Changes, DesignSystem, Preset } from '../schema';
import { TEXT_STYLE_NAMES } from '../schema';

export function buildTypography(preset: Preset, changes: Changes): DesignSystem['typography'] {
  const families = {
    heading: changes.headingFont ?? preset.fonts.heading,
    body: changes.bodyFont ?? preset.fonts.body,
  };
  return Object.fromEntries(
    TEXT_STYLE_NAMES.map((name) => {
      const { font, ...style } = preset.typography[name];
      return [name, { ...style, fontFamily: families[font] }];
    }),
  ) as DesignSystem['typography'];
}
