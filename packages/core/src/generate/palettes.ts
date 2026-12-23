import { createPalette, recolorPalette, resolveSeed } from '../color';
import type { Changes, DesignDocument, DesignSystem, Hex, PaletteName, Preset } from '../schema';
import { PALETTE_NAMES } from '../schema';
import { resolveChanges } from './changes';

type Palettes = DesignSystem['palettes'];

/**
 * Whether the user or a variant moved this palette's color away from the style's own. A palette
 * that follows the brand moves with it. Picking the style's own color again is no change.
 */
export function isRecolored(preset: Preset, changes: Changes, name: PaletteName): boolean {
  const differs = (palette: PaletteName) => {
    const chosen = changes.colors?.[palette];
    return chosen !== undefined && chosen !== preset.seeds[palette];
  };
  const followsBrand = typeof preset.seeds[name] !== 'string';
  return differs(name) || (followsBrand && differs('brand'));
}

/** A fixed style keeps its exact colors. Only palettes whose color changed are made again. */
function buildFixedPalettes(preset: Preset, changes: Changes): Palettes {
  const { palettes } = preset;
  if (!palettes) throw new Error(`${preset.name} needs palettes for fixed colors`);
  const entries = PALETTE_NAMES.map((name) => [
    name,
    isRecolored(preset, changes, name)
      ? recolorPalette(palettes[name], resolveSeed(preset, changes, name))
      : palettes[name],
  ]);
  return Object.fromEntries(entries) as Palettes;
}

/** The color a palette is built from in this design, for showing in a color control. */
export function paletteColor(preset: Preset, document: DesignDocument, name: PaletteName): Hex {
  return resolveSeed(preset, resolveChanges(preset, document), name);
}

export function buildPalettes(preset: Preset, changes: Changes): Palettes {
  const { colorMethod } = preset;
  if (colorMethod === 'fixed') return buildFixedPalettes(preset, changes);
  return Object.fromEntries(
    PALETTE_NAMES.map((name) => [
      name,
      createPalette(resolveSeed(preset, changes, name), colorMethod),
    ]),
  ) as Palettes;
}
