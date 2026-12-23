import type { CheckboxState, CheckboxValue } from '@dsg/core/component-looks';
import type { DesignContext } from '../../context';
import { resetAutoLayout } from '../../nodes/auto-layout';
import { bindNumber, setBorder, setFill, setStroke } from '../../nodes/bind';
import { ensureFrame, ensureText, ensureVector } from '../../nodes/ensure';
import { styleText } from '../../nodes/text';
import type { SetBlueprint, VariantProps } from './component-set';
import { colorOf, pick, radiusOf, spaceOf, textStyleOf } from './tokens';

const BOX_SIZE = 20;
const CHECK_STROKE = 2;
const CHECK_PATH = 'M 0 4.5 L 3.8 8.3 L 10.5 0.5';

const VALUES: Record<string, CheckboxValue> = { Off: 'off', On: 'on' };
const STATES: Record<string, CheckboxState> = { Default: 'default', Disabled: 'disabled' };

export function checkboxBlueprint(ctx: DesignContext): SetBlueprint {
  return {
    key: 'component:checkbox',
    name: 'Checkbox',
    axes: { Value: Object.keys(VALUES), State: Object.keys(STATES) },
    textProperties: [{ name: 'Label', defaultValue: 'Checkbox label', layerKey: 'label' }],
    apply: (variant, props) => applyCheckbox(ctx, variant, props),
  };
}

async function applyCheckbox(
  ctx: DesignContext,
  variant: ComponentNode,
  props: VariantProps,
): Promise<void> {
  const value = pick(VALUES, props.Value, 'checkbox value');
  const state = pick(STATES, props.State, 'checkbox state');
  const look = ctx.designSystem.looks.checkbox[value][state];
  resetAutoLayout(variant, { direction: 'HORIZONTAL', counterAlign: 'CENTER' });
  variant.fills = [];
  bindNumber(variant, 'itemSpacing', spaceOf(ctx, 'sm'));

  const box = ensureFrame(variant, 'box', ctx.run);
  resetAutoLayout(box, { direction: 'HORIZONTAL', primaryAlign: 'CENTER', counterAlign: 'CENTER' });
  box.resize(BOX_SIZE, BOX_SIZE);
  box.primaryAxisSizingMode = 'FIXED';
  box.counterAxisSizingMode = 'FIXED';
  bindNumber(box, 'cornerRadius', radiusOf(ctx, ctx.designSystem.components.checkboxRadius));
  setFill(box, look.fill ? colorOf(ctx, look.fill) : undefined);
  setBorder(box, look.border ? colorOf(ctx, look.border) : undefined, ctx.tokens.borderWidth);

  const check = ensureVector(box, 'check', ctx.run);
  check.vectorPaths = [{ windingRule: 'NONE', data: CHECK_PATH }];
  check.fills = [];
  setStroke(check, colorOf(ctx, look.text));
  check.strokeWeight = CHECK_STROKE;
  check.strokeCap = 'ROUND';
  check.strokeJoin = 'ROUND';
  check.visible = value === 'on';

  const label = ensureText(variant, 'label', ctx.run, 'Checkbox label');
  const labelColor = state === 'disabled' ? 'textMuted' : 'text';
  await styleText(
    label,
    textStyleOf(ctx, ctx.designSystem.looks.text.checkbox),
    colorOf(ctx, labelColor),
  );
}
