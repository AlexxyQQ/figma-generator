import type { Hex } from '../schema';
import { hexFromOklch, type LightnessChromaHue, oklchFromHex } from './oklch';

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

/** Chroma is full between these lightness values and fades toward white and black. */
const FULL_CHROMA_ABOVE_LIGHTNESS = 0.35;
const FULL_CHROMA_BELOW_LIGHTNESS = 0.85;

function chromaFade(lightness: number): number {
  const darkSide = lightness / FULL_CHROMA_ABOVE_LIGHTNESS;
  const lightSide = (1 - lightness) / (1 - FULL_CHROMA_BELOW_LIGHTNESS);
  return Math.min(1, darkSide, lightSide);
}

function nearestStepIndex(lightness: number): number {
  let nearest = 0;
  STEPS.forEach((candidate, index) => {
    const best = STEPS[nearest]?.lightness ?? 0;
    if (Math.abs(candidate.lightness - lightness) < Math.abs(best - lightness)) nearest = index;
  });
  return nearest;
}

function buildRamp(seed: LightnessChromaHue): Array<[string, Hex]> {
  const shades = STEPS.map(({ step, lightness }): [string, Hex] => [
    step,
    hexFromOklch({ lightness, chroma: seed.chroma * chromaFade(lightness), hue: seed.hue }),
  ]);
  return [['0', WHITE], ...shades, ['1000', BLACK]];
}

function lightnessOf(shade: [string, Hex] | undefined): number {
  if (!shade) throw new Error('The ramp is missing a step');
  return oklchFromHex(shade[1]).lightness;
}

/** Put the exact seed in the ramp only if it keeps the lightness strictly decreasing. */
function placeSeed(ramp: Array<[string, Hex]>, seed: Hex): void {
  // The ramp starts with white, so every step is one further along than in STEPS.
  const position = nearestStepIndex(oklchFromHex(seed).lightness) + 1;
  const { lightness } = oklchFromHex(seed);
  const fits =
    lightness < lightnessOf(ramp[position - 1]) && lightness > lightnessOf(ramp[position + 1]);
  const current = ramp[position];
  if (fits && current) ramp[position] = [current[0], seed];
}

export function createOklchPalette(seed: Hex): Record<string, Hex> {
  const ramp = buildRamp(oklchFromHex(seed));
  placeSeed(ramp, seed);
  return Object.fromEntries(ramp);
}
