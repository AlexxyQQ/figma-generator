import type { ColorMethod, Hex } from '../schema';
import { recolorPalette } from './fixed-palette';
import { createMaterialPalette } from './material-palette';
import { createOklchPalette } from './oklch-palette';

export { looksAlike } from './oklch';
export { resolveSeed } from './seed';
export { recolorPalette };

/** Fixed palettes come from the preset. A changed color gets `recolorPalette` instead. */
export function createPalette(
  seed: Hex,
  method: Exclude<ColorMethod, 'fixed'>,
): Record<string, Hex> {
  return method === 'oklch' ? createOklchPalette(seed) : createMaterialPalette(seed);
}
