import { looksAlike } from '../color';
import {
  contrastRatio,
  NON_TEXT_RATIO,
  neutralExtremes,
  resolveColor,
  stepsByLightness,
  TEXT_RATIO,
} from '../contrast';
import type { ColorRef, DesignSystem, Hex, SemanticColors, ThemeMode } from '../schema';

type Palettes = DesignSystem['palettes'];

/** The step of the exact brand color, or undefined when the palette had to leave it out. */
function brandStep(palettes: Palettes, brand: Hex): string | undefined {
  return Object.keys(palettes.brand).find((step) => palettes.brand[step] === brand);
}

/** The steps next to `step`. Hover is darker in light mode and lighter in dark mode when it can be. */
function hoverSteps(palettes: Palettes, step: string, mode: ThemeMode): string[] {
  const steps = stepsByLightness(palettes, 'brand');
  const index = steps.indexOf(step);
  const neighbors = [steps[index + 1], steps[index - 1]];
  if (mode === 'dark') neighbors.reverse();
  return neighbors.filter((neighbor) => neighbor !== undefined);
}

interface PrimaryColors {
  primaryHover: ColorRef;
  onPrimary: ColorRef;
  ratio: number;
}

/** Tries each hover shade with the style's own text color, white and black. The first readable one wins. */
function choosePrimaryColors(
  palettes: Palettes,
  colors: SemanticColors,
  primary: ColorRef,
  mode: ThemeMode,
): PrimaryColors | undefined {
  const { lightest, darkest } = neutralExtremes(palettes);
  const textColors: ColorRef[] = [colors.onPrimary, lightest, darkest];
  const options = hoverSteps(palettes, primary.step, mode).flatMap((step) => {
    const primaryHover: ColorRef = { palette: 'brand', step };
    return textColors.map((onPrimary) => {
      const text = resolveColor(palettes, onPrimary);
      const ratios = [primary, primaryHover].map((ref) =>
        contrastRatio(text, resolveColor(palettes, ref)),
      );
      return { primaryHover, onPrimary, ratio: Math.min(...ratios) };
    });
  });
  const mostReadable = [...options].sort((a, b) => b.ratio - a.ratio)[0];
  return options.find((option) => option.ratio >= TEXT_RATIO) ?? mostReadable;
}

/**
 * In light mode only a near-white brand is a problem: a bright yellow button is easy to see on
 * white even though its contrast is low. In dark mode dark colors vanish much sooner.
 */
function isVisibleOn(page: Hex, brand: Hex, mode: ThemeMode): boolean {
  return mode === 'light' ? !looksAlike(brand, page) : contrastRatio(brand, page) >= NON_TEXT_RATIO;
}

/**
 * Makes primary buttons use the exact brand color, wherever it landed in the palette. A brand color
 * that would disappear into the page keeps the style's own shade in that mode.
 */
export function applyExactBrandColor(
  palettes: Palettes,
  semantic: DesignSystem['semantic'],
  brand: Hex,
): DesignSystem['semantic'] {
  const step = brandStep(palettes, brand);
  if (step === undefined) return semantic;
  const primary: ColorRef = { palette: 'brand', step };

  function withBrand(mode: ThemeMode): SemanticColors {
    const colors = semantic[mode];
    const page = resolveColor(palettes, colors.surface);
    if (!isVisibleOn(page, brand, mode)) return colors;
    const chosen = choosePrimaryColors(palettes, colors, primary, mode);
    if (!chosen) return colors;
    const { primaryHover, onPrimary } = chosen;
    return { ...colors, primary, primaryHover, onPrimary };
  }

  return { light: withBrand('light'), dark: withBrand('dark') };
}
