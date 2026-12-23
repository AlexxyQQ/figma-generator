import type { Changes, ComponentTokens, DesignSystem } from '../schema';

type Radius = DesignSystem['radius'];

const RADIUS_SCALE = { small: 0.5, medium: 1, large: 1.5 } as const;

/** Radii that stay as they are however the corners are scaled: none is 0 and full is a pill. */
function scaleRadius(radius: Radius, scale: number): Radius {
  return {
    none: radius.none,
    sm: Math.round(radius.sm * scale),
    md: Math.round(radius.md * scale),
    lg: Math.round(radius.lg * scale),
    full: radius.full,
  };
}

export function applyCornersToRadius(radius: Radius, corners: Changes['corners']): Radius {
  if (corners === undefined || corners === 'pill') return radius;
  if (corners === 'square') return { none: 0, sm: 0, md: 0, lg: 0, full: 0 };
  return scaleRadius(radius, RADIUS_SCALE[corners]);
}

/**
 * Pill rounds buttons and badges only. The radius scale is untouched, so cards and inputs keep
 * their shape.
 */
export function applyCornersToComponents(
  components: ComponentTokens,
  corners: Changes['corners'],
): ComponentTokens {
  if (corners !== 'pill') return components;
  return { ...components, buttonRadius: 'full', badgeRadius: 'full' };
}
