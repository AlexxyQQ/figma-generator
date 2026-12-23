import { BUTTON_LOOKS, type ButtonState, type ButtonStyle } from '@dsg/core/component-looks';
import type { DesignContext } from '../../context';
import { setBorder, setFill } from '../../nodes/bind';
import { ensureText } from '../../nodes/ensure';
import { styleText } from '../../nodes/text';
import type { SetBlueprint, VariantProps } from './component-set';
import { applyControlFrame } from './control-frame';
import { colorOf, pick, textStyleOf } from './tokens';

const STYLES: Record<string, ButtonStyle> = {
  Primary: 'primary',
  Secondary: 'secondary',
  Outline: 'outline',
  Ghost: 'ghost',
  Danger: 'danger',
};
const STATES: Record<string, ButtonState> = {
  Default: 'default',
  Hover: 'hover',
  Disabled: 'disabled',
};

export function buttonBlueprint(ctx: DesignContext): SetBlueprint {
  return {
    key: 'component:button',
    name: 'Button',
    axes: { Style: Object.keys(STYLES), State: Object.keys(STATES) },
    textProperties: [{ name: 'Label', defaultValue: 'Button', layerKey: 'label' }],
    apply: (variant, props) => applyButton(ctx, variant, props),
  };
}

async function applyButton(
  ctx: DesignContext,
  variant: ComponentNode,
  props: VariantProps,
): Promise<void> {
  const style = pick(STYLES, props.Style, 'button style');
  const look = BUTTON_LOOKS[style][pick(STATES, props.State, 'button state')];
  const { buttonHeight, buttonRadius, buttonText } = ctx.designSystem.components;
  applyControlFrame(variant, ctx, {
    height: { pixels: buttonHeight, variable: ctx.tokens.buttonHeight },
    radius: buttonRadius,
    primaryAlign: 'CENTER',
  });
  setFill(variant, look.fill ? colorOf(ctx, look.fill) : undefined);
  setBorder(variant, look.border ? colorOf(ctx, look.border) : undefined, ctx.tokens.borderWidth);
  const label = ensureText(variant, 'label', ctx.run, 'Button');
  await styleText(label, textStyleOf(ctx, buttonText), colorOf(ctx, look.text));
}
