import type { ColorMethod, Hex } from '../schema';
import { createMaterialPalette } from './material-palette';
import { createOklchPalette } from './oklch-palette';

export { looksAlike } from './oklch';
export { resolveSeed } from './seed';

export function createPalette(seed: Hex, method: ColorMethod): Record<string, Hex> {
  return method === 'oklch' ? createOklchPalette(seed) : createMaterialPalette(seed);
}
