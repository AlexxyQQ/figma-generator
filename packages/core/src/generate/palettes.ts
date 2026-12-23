import { createPalette, resolveSeed } from '../color';
import type { Changes, DesignSystem, Preset } from '../schema';
import { PALETTE_NAMES } from '../schema';

export function buildPalettes(preset: Preset, changes: Changes): DesignSystem['palettes'] {
  return Object.fromEntries(
    PALETTE_NAMES.map((name) => [
      name,
      createPalette(resolveSeed(preset, changes, name), preset.colorMethod),
    ]),
  ) as DesignSystem['palettes'];
}
