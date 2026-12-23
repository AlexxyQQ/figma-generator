import type { Changes, DesignSystem } from '../schema';

const OPACITY_SCALE = { subtle: 0.5, strong: 1.75 } as const;

const OPACITY_PRECISION = 1000;

export function applyShadows(
  shadows: DesignSystem['shadows'],
  option: Changes['shadows'],
): DesignSystem['shadows'] {
  if (option === undefined) return shadows;
  const scaled = Object.entries(shadows).map(([name, layers]) => [
    name,
    option === 'none'
      ? []
      : layers.map((layer) => ({
          ...layer,
          opacity: scaleOpacity(layer.opacity, OPACITY_SCALE[option]),
        })),
  ]);
  return Object.fromEntries(scaled) as DesignSystem['shadows'];
}

function scaleOpacity(opacity: number, scale: number): number {
  return Math.min(1, Math.round(opacity * scale * OPACITY_PRECISION) / OPACITY_PRECISION);
}
