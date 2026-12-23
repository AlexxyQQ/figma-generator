import type { BadgeType } from '@dsg/core/component-looks';
import type { DesignContext } from '../../context';
import { resetAutoLayout } from '../../nodes/auto-layout';
import { bindNumber, setFill } from '../../nodes/bind';
import { ensureText } from '../../nodes/ensure';
import { styleText } from '../../nodes/text';
import type { SetBlueprint, VariantProps } from './component-set';
import { colorOf, pick, radiusOf, spaceOf, textStyleOf } from './tokens';

const TYPES: Record<string, BadgeType> = {
  Neutral: 'neutral',
  Brand: 'brand',
  Success: 'success',
  Warning: 'warning',
  Danger: 'danger',
  Info: 'info',
};

export function badgeBlueprint(ctx: DesignContext): SetBlueprint {
  return {
    key: 'component:badge',
    name: 'Badge',
    axes: { Type: Object.keys(TYPES) },
    textProperties: [{ name: 'Label', defaultValue: 'Badge', layerKey: 'label' }],
    apply: (variant, props) => applyBadge(ctx, variant, props),
  };
}

async function applyBadge(
  ctx: DesignContext,
  variant: ComponentNode,
  props: VariantProps,
): Promise<void> {
  const look = ctx.designSystem.looks.badge[pick(TYPES, props.Type, 'badge type')];
  resetAutoLayout(variant, {
    direction: 'HORIZONTAL',
    primaryAlign: 'CENTER',
    counterAlign: 'CENTER',
  });
  bindNumber(variant, 'paddingLeft', spaceOf(ctx, 'sm'));
  bindNumber(variant, 'paddingRight', spaceOf(ctx, 'sm'));
  bindNumber(variant, 'paddingTop', spaceOf(ctx, '2xs'));
  bindNumber(variant, 'paddingBottom', spaceOf(ctx, '2xs'));
  bindNumber(variant, 'cornerRadius', radiusOf(ctx, ctx.designSystem.components.badgeRadius));
  setFill(variant, look.fill ? colorOf(ctx, look.fill) : undefined);
  variant.strokes = [];
  const label = ensureText(variant, 'label', ctx.run, 'Badge');
  await styleText(
    label,
    textStyleOf(ctx, ctx.designSystem.looks.text.badge),
    colorOf(ctx, look.text),
  );
}
