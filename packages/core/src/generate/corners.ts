import type { Changes, ComponentTokens, Radius } from '../schema';
import { ownOverride } from './changes';

const RADIUS_SCALE = { square: 0, small: 0.5, medium: 1, large: 1.5, pill: 1 } as const;

export function buildRadius(radius: Radius, changes: Changes): Radius {
  const { corners } = changes;
  const scale = corners === undefined ? 1 : RADIUS_SCALE[corners];
  return {
    ...radius,
    steps: radius.steps.map((step) => {
      // A full radius means "as round as possible", so only square corners change it.
      const keeps = scale === 1 || (step.id === radius.roles.full && corners !== 'square');
      const value = keeps ? step.value : Math.round(step.value * scale);
      return { ...step, value: ownOverride(changes.radius?.overrides, step.id) ?? value };
    }),
  };
}

const RADIUS_TOKENS = ['buttonRadius', 'inputRadius', 'cardRadius'] as const;

/**
 * Pill rounds buttons and badges only. The radius scale is untouched, so cards and inputs keep
 * their shape. In a style with square components, rounded corners have nothing to scale, so those
 * components move to the medium radius first.
 */
export function applyCornersToComponents(
  components: ComponentTokens,
  corners: Changes['corners'],
): ComponentTokens {
  if (corners === undefined || corners === 'square') return components;
  if (corners === 'pill') return { ...components, buttonRadius: 'full', badgeRadius: 'full' };
  const rounded = { ...components };
  for (const token of RADIUS_TOKENS) {
    if (rounded[token] === 'none') rounded[token] = 'md';
  }
  return rounded;
}
