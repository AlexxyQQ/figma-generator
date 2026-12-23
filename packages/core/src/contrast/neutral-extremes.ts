import type { ColorRef, DesignSystem } from '../schema';
import { relativeLuminance } from './ratio';
import { resolveColor } from './resolve-color';

type Palettes = DesignSystem['palettes'];

/** Step names of a palette from the lightest to the darkest, whatever the names are. */
export function stepsByLightness(palettes: Palettes, palette: ColorRef['palette']): string[] {
  const luminance = (step: string) => relativeLuminance(resolveColor(palettes, { palette, step }));
  return Object.keys(palettes[palette]).sort((a, b) => luminance(b) - luminance(a));
}

/** The neutral shades closest to white and to black. */
export function neutralExtremes(palettes: Palettes): { lightest: ColorRef; darkest: ColorRef } {
  const steps = stepsByLightness(palettes, 'neutral');
  const [lightest, darkest] = [steps.at(0), steps.at(-1)];
  if (lightest === undefined || darkest === undefined) {
    throw new Error('The neutral palette is empty');
  }
  return {
    lightest: { palette: 'neutral', step: lightest },
    darkest: { palette: 'neutral', step: darkest },
  };
}
