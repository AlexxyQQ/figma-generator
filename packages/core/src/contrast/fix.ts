import type { ColorRef, DesignSystem, SemanticColors } from '../schema';
import { THEME_MODES } from '../schema';
import { neutralExtremes, stepsByLightness } from './neutral-extremes';
import { CONTRAST_RULES, type ContrastRule } from './pairs';
import { contrastRatio } from './ratio';
import { resolveColor } from './resolve-color';

type Palettes = DesignSystem['palettes'];

/** How far apart two shades of one palette are, counted in steps from light to dark. */
function distance(palettes: Palettes, from: ColorRef, to: ColorRef): number {
  const order = stepsByLightness(palettes, from.palette);
  return Math.abs(order.indexOf(from.step) - order.indexOf(to.step));
}

/** Every shade of the same palette, starting with `current` itself. */
function nearestShades(palettes: Palettes, current: ColorRef): ColorRef[] {
  const { palette } = current;
  const order = stepsByLightness(palettes, palette);
  const start = order.indexOf(current.step);
  const distances = new Map(order.map((step, index) => [step, Math.abs(index - start)]));
  return Object.keys(palettes[palette])
    .sort((a, b) => (distances.get(a) ?? 0) - (distances.get(b) ?? 0))
    .map((step) => ({ palette, step }));
}

/** Shades to try for a foreground: same palette, nearest first, then neutral white and black. */
function foregroundCandidates(palettes: Palettes, current: ColorRef): ColorRef[] {
  const { lightest, darkest } = neutralExtremes(palettes);
  return [...nearestShades(palettes, current), lightest, darkest];
}

function passesOn(
  palettes: Palettes,
  foreground: ColorRef,
  backgrounds: ColorRef[],
  required: number,
): boolean {
  const color = resolveColor(palettes, foreground);
  return backgrounds.every(
    (background) => contrastRatio(color, resolveColor(palettes, background)) >= required,
  );
}

function backgroundRefs(colors: SemanticColors, rule: ContrastRule): ColorRef[] {
  return rule.backgrounds.map((role) => colors[role]);
}

/** Moves each failing foreground to the nearest passing shade. Returns the rules that cannot pass. */
function fixForegrounds(palettes: Palettes, colors: SemanticColors): ContrastRule[] {
  const stuck: ContrastRule[] = [];
  for (const rule of CONTRAST_RULES) {
    const backgrounds = backgroundRefs(colors, rule);
    if (passesOn(palettes, colors[rule.foreground], backgrounds, rule.required)) continue;
    const found = foregroundCandidates(palettes, colors[rule.foreground]).find((candidate) =>
      passesOn(palettes, candidate, backgrounds, rule.required),
    );
    if (found) colors[rule.foreground] = found;
    else stuck.push(rule);
  }
  return stuck;
}

function nearestPassingBackground(
  palettes: Palettes,
  background: ColorRef,
  foreground: ColorRef,
  required: number,
): ColorRef | undefined {
  return nearestShades(palettes, background).find((candidate) =>
    passesOn(palettes, foreground, [candidate], required),
  );
}

interface BackgroundAdjustment {
  foreground: ColorRef;
  backgrounds: ColorRef[];
  cost: number;
}

/** What it would cost to make `foreground` readable by moving the backgrounds as little as needed. */
function planAdjustment(
  palettes: Palettes,
  colors: SemanticColors,
  rule: ContrastRule,
  foreground: ColorRef,
): BackgroundAdjustment | undefined {
  const backgrounds: ColorRef[] = [];
  let cost = 0;
  for (const background of backgroundRefs(colors, rule)) {
    const moved = nearestPassingBackground(palettes, background, foreground, rule.required);
    if (!moved) return undefined;
    backgrounds.push(moved);
    cost += distance(palettes, background, moved);
  }
  return { foreground, backgrounds, cost };
}

/** Last resort for a rule no foreground can satisfy: move the backgrounds the least possible. */
function adjustBackgrounds(palettes: Palettes, colors: SemanticColors, rule: ContrastRule): void {
  const plans = foregroundCandidates(palettes, colors[rule.foreground])
    .map((foreground) => planAdjustment(palettes, colors, rule, foreground))
    .filter((plan) => plan !== undefined);
  const cheapest = plans.reduce((best, plan) => (plan.cost < best.cost ? plan : best));
  colors[rule.foreground] = cheapest.foreground;
  rule.backgrounds.forEach((role, index) => {
    colors[role] = cheapest.backgrounds[index] ?? colors[role];
  });
}

function fixColors(palettes: Palettes, original: SemanticColors): SemanticColors {
  const colors = { ...original };
  for (const rule of fixForegrounds(palettes, colors)) adjustBackgrounds(palettes, colors, rule);
  // Moving a background can change what the other foregrounds on it need.
  fixForegrounds(palettes, colors);
  return colors;
}

/**
 * Returns semantic colors in which every checked pair passes. Palettes are never changed:
 * only the shade a role points to moves.
 */
export function fixContrast(
  palettes: Palettes,
  semantic: DesignSystem['semantic'],
): DesignSystem['semantic'] {
  const [light, dark] = THEME_MODES.map((mode) => fixColors(palettes, semantic[mode]));
  return { light, dark } as DesignSystem['semantic'];
}
