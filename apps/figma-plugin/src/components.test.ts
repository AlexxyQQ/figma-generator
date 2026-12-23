import { defaultLooks } from '@dsg/core/component-looks';
import { typeRoles } from '@dsg/core/tokens';
import { describe, expect, it } from 'vitest';
import type { FakeNode } from './testing/fake-node';
import { byKey, makeDesignSystem, nodesOfType, runPlugin, setup } from './testing/scenario';

const designSystem = makeDesignSystem();

async function build(overrides: Partial<typeof designSystem.components> = {}) {
  const fake = setup();
  const components = { ...designSystem.components, ...overrides };
  await runPlugin({ ...designSystem, components, looks: defaultLooks(components.inputStyle) });
  const component = (name: string) => byKey(nodesOfType(fake, 'COMPONENT'), `component:${name}`);
  return { fake, component };
}

const subtree = (node: FakeNode): FakeNode[] => [node, ...node.descendants()];
const paints = (node: FakeNode) =>
  [...node.fills, ...node.strokes] as { boundVariables?: { color?: { id: string } } }[];
const idOf = (fake: ReturnType<typeof setup>, key: string) => byKey(fake.variableList, key).id;

describe('component sets', () => {
  it('has the requested variants', async () => {
    const { fake } = await build();
    const sets = nodesOfType(fake, 'COMPONENT_SET');
    const variantCount = (key: string) => byKey(sets, key).children.length;
    expect(variantCount('component:button')).toBe(15);
    expect(variantCount('component:input')).toBe(4);
    expect(variantCount('component:checkbox')).toBe(4);
    expect(variantCount('component:badge')).toBe(6);
    expect(
      nodesOfType(fake, 'COMPONENT').some(
        (c) => c.name === 'Card' && c.parent?.type !== 'COMPONENT_SET',
      ),
    ).toBe(true);
  });

  it('names variants so Figma reads their properties', async () => {
    const { fake } = await build();
    const names = byKey(nodesOfType(fake, 'COMPONENT_SET'), 'component:button').children.map(
      (c) => c.name,
    );
    expect(names).toContain('Style=Primary, State=Default');
    expect(names).toContain('Style=Danger, State=Disabled');
  });

  it('gives the label an editable text property', async () => {
    const { fake, component } = await build();
    const set = byKey(nodesOfType(fake, 'COMPONENT_SET'), 'component:button');
    const property = Object.keys(set.componentPropertyDefinitions).find((name) =>
      name.startsWith('Label#'),
    );
    expect(property).toBeDefined();
    const label = component('button/Style=Ghost, State=Hover').findOne(
      (node) => node.type === 'TEXT',
    );
    expect(label?.componentPropertyReferences.characters).toBe(property);
  });
});

describe('every generated component', () => {
  it('binds colors, spacing and radius to variables', async () => {
    const { fake } = await build();
    const components = nodesOfType(fake, 'COMPONENT');
    expect(components).toHaveLength(30);
    for (const component of components) {
      const nodes = subtree(component);
      const unbound = nodes.flatMap(paints).filter((paint) => !paint.boundVariables?.color);
      expect(unbound, component.name).toHaveLength(0);
      const fields = new Set(nodes.flatMap((node) => Object.keys(node.boundVariables)));
      expect(fields.has('cornerRadius'), `${component.name} radius`).toBe(true);
      expect(
        fields.has('itemSpacing') || fields.has('paddingLeft'),
        `${component.name} spacing`,
      ).toBe(true);
      const hasPaint = nodes.some((node) => paints(node).length > 0);
      expect(hasPaint, `${component.name} has colors`).toBe(true);
    }
  });

  it('uses a text style and a bound color on every text layer', async () => {
    const { fake } = await build();
    for (const component of nodesOfType(fake, 'COMPONENT')) {
      for (const text of subtree(component).filter((node) => node.type === 'TEXT')) {
        expect(text.textStyleId, component.name).not.toBe('');
        expect((text.fills[0] as { boundVariables?: object }).boundVariables).toBeDefined();
      }
    }
  });
});

describe('button', () => {
  it('follows the component settings', async () => {
    const { fake, component } = await build();
    const { controlPaddingX, buttonRadius } = designSystem.components;
    const button = component('button/Style=Primary, State=Default');
    expect(button.boundVariables.height?.id).toBe(idOf(fake, 'layout:button-height'));
    expect(button.boundVariables.paddingLeft?.id).toBe(
      idOf(fake, `layout:space/${controlPaddingX}`),
    );
    expect(button.boundVariables.cornerRadius?.id).toBe(
      idOf(fake, `layout:radius/${buttonRadius}`),
    );
    expect(button.height).toBe(designSystem.components.buttonHeight);
  });

  it('looks different per style and state', async () => {
    const { fake, component } = await build();
    const fillOf = (name: string) =>
      (
        component(`button/${name}`).fills[0] as
          | { boundVariables?: { color: { id: string } } }
          | undefined
      )?.boundVariables?.color.id;
    expect(fillOf('Style=Primary, State=Default')).toBe(idOf(fake, 'semantic:primary'));
    expect(fillOf('Style=Primary, State=Hover')).toBe(idOf(fake, 'semantic:primaryHover'));
    expect(fillOf('Style=Danger, State=Default')).toBe(idOf(fake, 'semantic:danger'));
    expect(fillOf('Style=Outline, State=Default')).toBeUndefined();
    expect(component('button/Style=Outline, State=Default').strokes).toHaveLength(1);
    expect(component('button/Style=Ghost, State=Default').strokes).toHaveLength(0);
  });
});

describe('input', () => {
  it('draws an outline on every side', async () => {
    const { component } = await build({ inputStyle: 'outlined' });
    const input = component('input/State=Default');
    expect(input.fills).toHaveLength(1);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      expect(input.boundVariables[`stroke${side}Weight`]).toBeDefined();
    }
  });

  it('draws only a bottom line when underlined, without a fill', async () => {
    const { component } = await build({ inputStyle: 'underlined' });
    const input = component('input/State=Default');
    expect(input.fills).toHaveLength(0);
    expect(input.boundVariables.strokeBottomWeight).toBeDefined();
    expect(input.boundVariables.strokeTopWeight).toBeUndefined();
    expect(input.strokes).toHaveLength(1);
  });

  it('has a fill and only a bottom line when filled, and changes the line on focus', async () => {
    const { fake, component } = await build({ inputStyle: 'filled' });
    const input = component('input/State=Default');
    expect(input.fills).toHaveLength(1);
    expect(input.boundVariables.strokeBottomWeight).toBeDefined();
    expect(input.boundVariables.strokeTopWeight).toBeUndefined();
    const focus = component('input/State=Focus');
    expect(
      (focus.strokes[0] as { boundVariables: { color: { id: string } } }).boundVariables.color.id,
    ).toBe(idOf(fake, 'semantic:focusRing'));
  });

  it('has its own height and radius, separate from buttons', async () => {
    const { fake, component } = await build({ inputRadius: 'sm', buttonRadius: 'full' });
    const input = component('input/State=Default');
    expect(input.boundVariables.height?.id).toBe(idOf(fake, 'layout:input-height'));
    expect(input.boundVariables.cornerRadius?.id).toBe(idOf(fake, 'layout:radius/sm'));
  });

  it('shows the error state in the danger color', async () => {
    const { fake, component } = await build({ inputStyle: 'outlined' });
    const error = component('input/State=Error');
    expect(
      (error.strokes[0] as { boundVariables: { color: { id: string } } }).boundVariables.color.id,
    ).toBe(idOf(fake, 'semantic:danger'));
  });
});

describe('checkbox', () => {
  it('shows the check mark only when on', async () => {
    const { component } = await build();
    const mark = (name: string) =>
      component(`checkbox/${name}`).findOne((node) => node.type === 'VECTOR');
    expect(mark('Value=On, State=Default')?.visible).toBe(true);
    expect(mark('Value=Off, State=Default')?.visible).toBe(false);
  });

  it('uses the checkbox radius', async () => {
    const { fake, component } = await build();
    const box = component('checkbox/Value=Off, State=Default').findOne(
      (node) => node.type === 'FRAME',
    );
    expect(box?.boundVariables.cornerRadius?.id).toBe(
      idOf(fake, `layout:radius/${designSystem.components.checkboxRadius}`),
    );
  });
});

describe('card', () => {
  it('draws a border only when the style asks for one', async () => {
    expect((await build({ cardBorder: true })).component('card').strokes).toHaveLength(1);
    expect((await build({ cardBorder: false })).component('card').strokes).toHaveLength(0);
  });

  it('applies the shadow style, or none', async () => {
    const withShadow = await build({ cardShadow: 'md' });
    const style = byKey(withShadow.fake.styles, 'effect-style:md');
    expect(withShadow.component('card').effectStyleId).toBe(style.id);
    expect((await build({ cardShadow: 'none' })).component('card').effectStyleId).toBe('');
  });

  it('uses the card padding and radius', async () => {
    const { fake, component } = await build({ cardPadding: 'xl', cardRadius: 'lg' });
    const card = component('card');
    expect(card.boundVariables.paddingTop?.id).toBe(idOf(fake, 'layout:space/xl'));
    expect(card.boundVariables.cornerRadius?.id).toBe(idOf(fake, 'layout:radius/lg'));
  });
});

describe('badge', () => {
  it('has a variant per status with matching subtle colors', async () => {
    const { fake, component } = await build({ badgeRadius: 'full' });
    const badge = component('badge/Type=Success');
    expect(
      (badge.fills[0] as { boundVariables: { color: { id: string } } }).boundVariables.color.id,
    ).toBe(idOf(fake, 'semantic:successSubtle'));
    expect(badge.boundVariables.cornerRadius?.id).toBe(idOf(fake, 'layout:radius/full'));
  });
});

describe('styles', () => {
  it('creates a shadow style per level that has layers', async () => {
    const { fake } = await build();
    for (const [name, layers] of Object.entries(designSystem.shadows)) {
      const exists = fake.styles.some(
        (style) => style.getPluginData('dsg.key') === `effect-style:${name}`,
      );
      expect(exists).toBe(layers.length > 0);
    }
  });

  it('creates one text style per typography entry', async () => {
    const { fake } = await build();
    for (const [name, { value: spec }] of typeRoles(designSystem)) {
      const style = byKey(fake.styles, `text-style:${name}`);
      expect(style.fontSize).toBe(spec.fontSize);
      expect(style.lineHeight).toEqual({ unit: 'PIXELS', value: spec.lineHeight });
    }
  });
});

describe('running again with bigger components', () => {
  it('lays the variants out again so they never overlap', async () => {
    const { fake } = await build({ buttonHeight: 32 });
    const set = byKey(nodesOfType(fake, 'COMPONENT_SET'), 'component:button');
    for (const variant of set.children) variant.y = 0;
    await runPlugin({
      ...designSystem,
      components: { ...designSystem.components, buttonHeight: 64 },
    });
    expect(new Set(set.children.map((variant) => variant.y)).size).toBe(5);
  });
});
