import type { Hex } from '../schema';
import { hexFromOklch, type LightnessChromaHue, oklchFromHex } from './oklch';

/** Steps from light to dark. */
export type Ramp = Array<[step: string, hex: Hex]>;

/** Chroma is full between these lightness values and fades toward white and black. */
const FULL_CHROMA_ABOVE_LIGHTNESS = 0.35;
const FULL_CHROMA_BELOW_LIGHTNESS = 0.85;

export function chromaFade(lightness: number): number {
  const darkSide = lightness / FULL_CHROMA_ABOVE_LIGHTNESS;
  const lightSide = (1 - lightness) / (1 - FULL_CHROMA_BELOW_LIGHTNESS);
  return Math.min(1, darkSide, lightSide);
}

/** The seed's hue and chroma at a given lightness. */
export function shadeOf(seed: LightnessChromaHue, lightness: number): Hex {
  return hexFromOklch({ lightness, chroma: seed.chroma * chromaFade(lightness), hue: seed.hue });
}

function lightnessAt(ramp: Ramp, index: number): number {
  const shade = ramp[index];
  if (!shade) throw new Error('The ramp is missing a step');
  return oklchFromHex(shade[1]).lightness;
}

/**
 * Puts the exact seed at the step with the closest lightness, but only if the ramp stays strictly
 * ordered. The first and last step are never replaced: they are the near-white and near-black ends.
 */
export function placeSeed(ramp: Ramp, seed: Hex): void {
  const { lightness } = oklchFromHex(seed);
  let nearest = 1;
  for (let index = 2; index < ramp.length - 1; index += 1) {
    const better =
      Math.abs(lightnessAt(ramp, index) - lightness) <
      Math.abs(lightnessAt(ramp, nearest) - lightness);
    if (better) nearest = index;
  }
  const current = ramp[nearest];
  const fits =
    lightness < lightnessAt(ramp, nearest - 1) && lightness > lightnessAt(ramp, nearest + 1);
  if (current && fits) ramp[nearest] = [current[0], seed];
}
