import type { Changes, ComponentTokens, DesignSystem } from '../schema';

/** Spacing and heights scale by different amounts: heights snap to a 4px grid. */
const DENSITY_SCALE = {
  compact: { spacing: 0.75, height: 0.8 },
  default: { spacing: 1, height: 1 },
  comfortable: { spacing: 1.25, height: 1.2 },
} as const;

const HEIGHT_GRID = 4;

export function applyDensityToSpacing(
  spacing: DesignSystem['spacing'],
  density: Changes['density'],
): DesignSystem['spacing'] {
  if (density === undefined) return spacing;
  const { spacing: scale } = DENSITY_SCALE[density];
  return Object.fromEntries(
    Object.entries(spacing).map(([name, pixels]) => [name, Math.round(pixels * scale)]),
  ) as DesignSystem['spacing'];
}

export function applyDensityToComponents(
  components: ComponentTokens,
  density: Changes['density'],
): ComponentTokens {
  if (density === undefined) return components;
  const { height: scale } = DENSITY_SCALE[density];
  const resize = (height: number) => Math.round((height * scale) / HEIGHT_GRID) * HEIGHT_GRID;
  return {
    ...components,
    buttonHeight: resize(components.buttonHeight),
    inputHeight: resize(components.inputHeight),
  };
}
