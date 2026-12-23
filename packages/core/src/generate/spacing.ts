import type { Changes, Spacing } from '../schema';
import { ownOverride } from './changes';
import { DENSITY_SCALE } from './density';

/** Rescales from the style's own base, then applies density. Single overrides win over both. */
export function buildSpacing(spacing: Spacing, changes: Changes): Spacing {
  const base = changes.spacing?.base ?? spacing.base;
  const factor = (base / spacing.base) * DENSITY_SCALE[changes.density ?? 'default'].spacing;
  const scaled = keepOrder(
    spacing.steps.map((step) => step.value),
    factor,
  );
  return {
    ...spacing,
    base,
    steps: spacing.steps.map((step, index) => ({
      ...step,
      value: ownOverride(changes.spacing?.overrides, step.id) ?? scaled[index] ?? step.value,
    })),
  };
}

/** Whole pixels. Rounding must not make two different steps equal. */
function keepOrder(values: number[], factor: number): number[] {
  const scaled: number[] = [];
  let before: { original: number; scaled: number } | undefined;
  for (const value of values) {
    let next = Math.round(value * factor);
    if (before && value > before.original && next <= before.scaled) next = before.scaled + 1;
    scaled.push(next);
    before = { original: value, scaled: next };
  }
  return scaled;
}
