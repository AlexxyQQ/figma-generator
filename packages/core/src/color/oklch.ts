import { clampChroma, differenceEuclidean, formatHex, type Oklch, oklch } from 'culori';
import type { Hex } from '../schema';

/** A color as lightness 0 to 1, chroma, and hue in degrees. */
export interface LightnessChromaHue {
  lightness: number;
  chroma: number;
  hue: number;
}

const SIX_DIGIT_HEX = /^#[0-9a-f]{6}$/i;

export function oklchFromHex(hex: Hex): LightnessChromaHue {
  if (!SIX_DIGIT_HEX.test(hex)) throw new Error(`Not a six-digit hex color: ${hex}`);
  const color = oklch(hex);
  if (!color) throw new Error(`Not a color: ${hex}`);
  // Greys have no hue; any hue gives the same color at zero chroma.
  return { lightness: color.l, chroma: color.c, hue: color.h ?? 0 };
}

/** Keeps lightness and hue and lowers chroma until the color fits in sRGB, so nothing is clipped. */
export function hexFromOklch({ lightness, chroma, hue }: LightnessChromaHue): Hex {
  const wanted: Oklch = { mode: 'oklch', l: lightness, c: Math.max(0, chroma), h: hue };
  return formatHex(clampChroma(wanted, 'oklch')) as Hex;
}

/** Below this distance two colors are hard to tell apart. White and pale cream are about 0.04. */
const BARELY_DIFFERENT = 0.06;
const colorDistance = differenceEuclidean('oklab');

/** Unlike a contrast ratio, this also sees hue: yellow on white has low contrast but is easy to see. */
export function looksAlike(a: Hex, b: Hex): boolean {
  return colorDistance(a, b) < BARELY_DIFFERENT;
}
