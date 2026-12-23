import type { Hex } from '../schema';
import { oklchFromHex } from './oklch';
import { placeSeed, shadeOf } from './ramp';

/**
 * A new palette with the same step names and the same lightness curve as `original`, in the hue and
 * chroma of `seed`. The exact seed replaces the nearest step when that keeps the order.
 */
export function recolorPalette(original: Record<string, Hex>, seed: Hex): Record<string, Hex> {
  const target = oklchFromHex(seed);
  const ramp = Object.entries(original)
    .map(([step, hex]) => ({ step, lightness: oklchFromHex(hex).lightness }))
    .sort((a, b) => b.lightness - a.lightness)
    .map(({ step, lightness }): [string, Hex] => [step, shadeOf(target, lightness)]);
  placeSeed(ramp, seed);
  const order = Object.keys(original);
  ramp.sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
  return Object.fromEntries(ramp);
}
