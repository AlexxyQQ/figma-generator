import type { Hex } from '../schema';
import { type LightnessChromaHue, oklchFromHex } from './oklch';
import { placeSeed, type Ramp, shadeOf } from './ramp';

/** Target lightness per step. The same for every hue so a step has similar luminance everywhere. */
const STEPS = [
  { step: '50', lightness: 0.975 },
  { step: '100', lightness: 0.945 },
  { step: '200', lightness: 0.89 },
  { step: '300', lightness: 0.82 },
  { step: '400', lightness: 0.73 },
  { step: '500', lightness: 0.64 },
  { step: '600', lightness: 0.55 },
  { step: '700', lightness: 0.46 },
  { step: '800', lightness: 0.37 },
  { step: '900', lightness: 0.28 },
  { step: '950', lightness: 0.2 },
];

/** Step 0 is white and step 1000 is black. The seed never replaces them. */
const WHITE: Hex = '#ffffff';
const BLACK: Hex = '#000000';

function buildRamp(seed: LightnessChromaHue): Ramp {
  const shades = STEPS.map(({ step, lightness }): [string, Hex] => [
    step,
    shadeOf(seed, lightness),
  ]);
  return [['0', WHITE], ...shades, ['1000', BLACK]];
}

export function createOklchPalette(seed: Hex): Record<string, Hex> {
  const ramp = buildRamp(oklchFromHex(seed));
  placeSeed(ramp, seed);
  return Object.fromEntries(ramp);
}
