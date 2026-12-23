import { type InputState, inputHasFullBorder } from '@dsg/core/component-looks';
import type { DesignContext } from '../../context';
import { type Side, setBorder, setFill } from '../../nodes/bind';
import { ensureText } from '../../nodes/ensure';
import { styleText } from '../../nodes/text';
import type { SetBlueprint, VariantProps } from './component-set';
import { applyControlFrame } from './control-frame';
import { colorOf, pick, textStyleOf } from './tokens';

const INPUT_WIDTH = 240;
const STATES: Record<string, InputState> = {
  Default: 'default',
  Focus: 'focus',
  Error: 'error',
  Disabled: 'disabled',
};
const ALL_SIDES: readonly Side[] = ['top', 'right', 'bottom', 'left'];
const BOTTOM_ONLY: readonly Side[] = ['bottom'];

export function inputBlueprint(ctx: DesignContext): SetBlueprint {
  return {
    key: 'component:input',
    name: 'Input',
    axes: { State: Object.keys(STATES) },
    textProperties: [{ name: 'Value', defaultValue: 'Placeholder', layerKey: 'value' }],
    apply: (variant, props) => applyInput(ctx, variant, props),
  };
}

async function applyInput(
  ctx: DesignContext,
  variant: ComponentNode,
  props: VariantProps,
): Promise<void> {
  const { inputStyle, inputHeight, inputRadius } = ctx.designSystem.components;
  const state = pick(STATES, props.State, 'input state');
  const look = ctx.designSystem.looks.input[state];
  applyControlFrame(variant, ctx, {
    width: INPUT_WIDTH,
    height: { pixels: inputHeight, variable: ctx.tokens.inputHeight },
    radius: inputStyle === 'underlined' ? 'none' : inputRadius,
    primaryAlign: 'MIN',
  });
  setFill(variant, look.fill ? colorOf(ctx, look.fill) : undefined);
  setBorder(
    variant,
    look.border ? colorOf(ctx, look.border) : undefined,
    ctx.tokens.borderWidth,
    inputHasFullBorder(inputStyle) ? ALL_SIDES : BOTTOM_ONLY,
  );
  const value = ensureText(variant, 'value', ctx.run, 'Placeholder');
  // The default state shows a placeholder, which is quieter than typed text. A style that gives the
  // input its own text color, for example on a tinted fill, keeps it.
  const textColor = state === 'default' && look.text === 'text' ? 'textMuted' : look.text;
  await styleText(
    value,
    textStyleOf(ctx, ctx.designSystem.looks.text.input),
    colorOf(ctx, textColor),
  );
}
