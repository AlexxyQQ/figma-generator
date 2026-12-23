import type { Hex } from '../schema';
import { argbFromHex, Hct, hexFromArgb, TonalPalette } from './material-library';

/** Material's tone scale: 0 is black and 100 is white. */
const TONES = [
  0, 4, 6, 10, 12, 17, 20, 22, 24, 30, 40, 50, 60, 70, 80, 87, 90, 92, 94, 95, 96, 98, 99, 100,
];

/** The seed's hue and chroma are kept, but the seed itself usually does not appear as a tone. */
export function createMaterialPalette(seed: Hex): Record<string, Hex> {
  const { hue, chroma } = Hct.fromInt(argbFromHex(seed));
  const palette = TonalPalette.fromHueAndChroma(hue, chroma);
  return Object.fromEntries(
    TONES.map((tone) => [String(tone), hexFromArgb(palette.tone(tone)) as Hex]),
  );
}
