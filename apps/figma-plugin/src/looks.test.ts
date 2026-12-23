import { defaultLooks } from '@dsg/core/component-looks';
import { describe, expect, it } from 'vitest';
import {
  byKey,
  makeDesignSystem,
  nodesOfType,
  runPlugin,
  setup,
  variableByKey,
} from './testing/scenario';

const base = makeDesignSystem();

type Looks = typeof base.looks;

/** Builds the components with a style's own looks, as a style that changes the default table would. */
async function build(change: (looks: Looks) => Looks, inputStyle = base.components.inputStyle) {
  const fake = setup();
  const components = { ...base.components, inputStyle };
  await runPlugin({ ...base, components, looks: change(defaultLooks(inputStyle)) });
  const component = (name: string) => byKey(nodesOfType(fake, 'COMPONENT'), `component:${name}`);
  return { fake, component };
}

const colorOf = (node: { fills: unknown[]; strokes: unknown[] }, kind: 'fills' | 'strokes') =>
  (node[kind][0] as { boundVariables?: { color?: { id: string } } } | undefined)?.boundVariables
    ?.color?.id;

describe('component looks from a style', () => {
  it('draws the border of a secondary button', async () => {
    const { fake, component } = await build((looks) => ({
      ...looks,
      button: {
        ...looks.button,
        secondary: {
          ...looks.button.secondary,
          default: { fill: 'secondarySubtle', text: 'onSecondarySubtle', border: 'borderStrong' },
        },
      },
    }));
    const button = component('button/Style=Secondary, State=Default');
    expect(colorOf(button, 'strokes')).toBe(variableByKey(fake, 'semantic:borderStrong').id);
    expect(button.boundVariables.strokeTopWeight?.id).toBe(
      variableByKey(fake, 'layout:border-width').id,
    );
    expect(colorOf(button, 'fills')).toBe(variableByKey(fake, 'semantic:secondarySubtle').id);
    const plain = component('button/Style=Secondary, State=Hover');
    expect(plain.strokes).toHaveLength(0);
  });

  it('has no fill on a disabled look that has none', async () => {
    const { component } = await build((looks) => looks);
    const disabled = component('button/Style=Ghost, State=Disabled');
    expect(disabled.fills).toHaveLength(0);
    expect(disabled.strokes).toHaveLength(0);
  });

  it('keeps the text color a style gives an input on a tinted fill', async () => {
    const { fake, component } = await build((looks) => ({
      ...looks,
      input: {
        ...looks.input,
        default: { fill: 'primarySubtle', text: 'onPrimarySubtle', border: 'border' },
      },
    }));
    const value = component('input/State=Default').findOne((node) => node.type === 'TEXT');
    expect(colorOf(value as never, 'fills')).toBe(
      variableByKey(fake, 'semantic:onPrimarySubtle').id,
    );
  });

  it('shows a quiet placeholder in the default state when the look uses the normal text color', async () => {
    const { fake, component } = await build((looks) => looks, 'filled');
    const placeholder = component('input/State=Default').findOne((node) => node.type === 'TEXT');
    const typed = component('input/State=Focus').findOne((node) => node.type === 'TEXT');
    expect(colorOf(placeholder as never, 'fills')).toBe(
      variableByKey(fake, 'semantic:textMuted').id,
    );
    expect(colorOf(typed as never, 'fills')).toBe(variableByKey(fake, 'semantic:text').id);
  });

  it('puts the line of an underlined input at the bottom only, even with a fill', async () => {
    const { fake, component } = await build(
      (looks) => ({
        ...looks,
        input: { ...looks.input, focus: { ...looks.input.focus, fill: 'surfaceSunken' } },
      }),
      'underlined',
    );
    const focus = component('input/State=Focus');
    expect(colorOf(focus, 'fills')).toBe(variableByKey(fake, 'semantic:surfaceSunken').id);
    expect(focus.boundVariables.strokeBottomWeight).toBeDefined();
    expect(focus.boundVariables.strokeTopWeight).toBeUndefined();
    expect(focus.boundVariables.cornerRadius?.id).toBe(
      variableByKey(fake, 'layout:radius/none').id,
    );
  });
});
