import { describe, expect, it } from 'vitest';
import type { FakeNode } from './testing/fake-node';
import {
  byKey,
  keyOf,
  makeDesignSystem,
  nodesOfType,
  runPlugin,
  setup,
  snapshotCounts,
} from './testing/scenario';

describe('running twice', () => {
  it('creates nothing new', async () => {
    const fake = setup();
    const first = await runPlugin();
    const before = snapshotCounts(fake);
    const second = await runPlugin();
    expect(snapshotCounts(fake)).toEqual(before);
    expect(first.created).toBeGreaterThan(0);
    expect(second.created).toBe(0);
  });

  it('keeps the same component and variable ids so instances survive', async () => {
    const fake = setup();
    await runPlugin();
    const idsOf = () => ({
      components: nodesOfType(fake, 'COMPONENT')
        .map((node) => `${keyOf(node)}=${node.id}`)
        .sort(),
      sets: nodesOfType(fake, 'COMPONENT_SET')
        .map((node) => `${keyOf(node)}=${node.id}`)
        .sort(),
      variables: fake.variableList.map((variable) => `${keyOf(variable)}=${variable.id}`).sort(),
    });
    const before = idsOf();
    await runPlugin();
    expect(idsOf()).toEqual(before);
    expect(before.components).toHaveLength(15 + 4 + 4 + 1 + 6);
  });

  it('updates values when the design changes', async () => {
    const fake = setup();
    await runPlugin(makeDesignSystem({ colors: { brand: '#4f46e5' } }));
    const brand = byKey(fake.variableList, 'primitive:brand/600');
    const modeId = byKey(fake.collections, 'primitives').defaultModeId;
    const before = brand.valuesByMode[modeId];
    const counts = snapshotCounts(fake);

    await runPlugin(makeDesignSystem({ colors: { brand: '#ffc800' } }));
    expect(brand.valuesByMode[modeId]).not.toEqual(before);
    expect(snapshotCounts(fake)).toEqual(counts);
  });

  it('updates component bindings when the component style changes', async () => {
    const fake = setup();
    const designSystem = makeDesignSystem();
    await runPlugin({
      ...designSystem,
      components: { ...designSystem.components, inputStyle: 'outlined' },
    });
    const input = byKey(nodesOfType(fake, 'COMPONENT'), 'component:input/State=Default');
    expect(input.boundVariables.strokeTopWeight).toBeDefined();

    await runPlugin({
      ...designSystem,
      components: { ...designSystem.components, inputStyle: 'underlined' },
    });
    expect(input.boundVariables.strokeTopWeight).toBeUndefined();
    expect(input.boundVariables.strokeBottomWeight).toBeDefined();
  });
});

describe('repairing a file', () => {
  it('recreates what the user deleted', async () => {
    const fake = setup();
    await runPlugin();
    const before = snapshotCounts(fake);
    byKey(fake.variableList, 'semantic:primary').remove();
    byKey(fake.collections, 'layout').remove();
    byKey(nodesOfType(fake, 'COMPONENT'), 'component:button/Style=Primary, State=Hover').remove();
    byKey(nodesOfType(fake, 'FRAME'), 'foundations').remove();
    fake.styles.find((style) => keyOf(style) === 'text-style:display')?.remove();

    await runPlugin();
    const after = snapshotCounts(fake);
    expect(after.collections).toBe(before.collections);
    expect(after.variables).toBe(before.variables);
    expect(after.styles).toBe(before.styles);
    expect(nodesOfType(fake, 'COMPONENT')).toHaveLength(30);
    expect(nodesOfType(fake, 'FRAME').some((node) => keyOf(node) === 'foundations')).toBe(true);
  });

  it('finishes the job after a run that stopped halfway', async () => {
    const fake = setup();
    const original = fake.combineAsVariants;
    fake.combineAsVariants = () => {
      throw new Error('Figma went away');
    };
    await expect(runPlugin()).rejects.toThrow('Figma went away');

    fake.combineAsVariants = original;
    await runPlugin();
    const repaired = snapshotCounts(fake);

    const clean = setup();
    await runPlugin();
    expect(snapshotCounts(clean).variables).toBe(repaired.variables);
    expect(nodesOfType(fake, 'COMPONENT_SET')).toHaveLength(4);
    expect(nodesOfType(fake, 'COMPONENT')).toHaveLength(30);
  });
});

describe('things the user made', () => {
  it('are never touched', async () => {
    const fake = setup();
    await runPlugin();

    const userCollection = fake.variables.createVariableCollection('My brand');
    const userVariable = fake.variables.createVariable('mine', userCollection, 'FLOAT');
    userVariable.setValueForMode(userCollection.defaultModeId, 7);
    const userStyle = fake.createTextStyle();
    userStyle.name = 'Mine';
    const userFrame = fake.createFrame();
    userFrame.name = 'My frame';
    const foundations = byKey(nodesOfType(fake, 'FRAME'), 'foundations');
    const userInside: FakeNode = fake.createRectangle();
    userInside.name = 'My note';
    foundations.appendChild(userInside);
    const components = byKey(nodesOfType(fake, 'FRAME'), 'components');
    const userInstance = fake.createFrame();
    components.appendChild(userInstance);

    await runPlugin(makeDesignSystem({ colors: { brand: '#ffc800' } }));

    expect(userCollection.removed).toBe(false);
    expect(userVariable.valuesByMode[userCollection.defaultModeId]).toBe(7);
    expect(userStyle.removed).toBe(false);
    expect(userStyle.name).toBe('Mine');
    expect(userFrame.parent).toBe(fake.currentPage);
    expect(userInside.parent).toBe(foundations);
    expect(userInstance.parent).toBe(components);
    expect(userInside.removed).toBe(false);
  });

  it('are not matched by key, even if named like ours', async () => {
    const fake = setup();
    const lookalike = fake.variables.createVariableCollection('Primitives');
    await runPlugin();
    expect(byKey(fake.collections, 'primitives')).not.toBe(lookalike);
    expect(lookalike.variableIds).toHaveLength(0);
  });

  it('only our own drawings of removed colors are cleaned up; the variables stay', async () => {
    const fake = setup();
    const designSystem = makeDesignSystem();
    await runPlugin(designSystem);
    const used = new Set(
      [
        ...Object.values(designSystem.semantic.light),
        ...Object.values(designSystem.semantic.dark),
      ].map((ref) => `${ref.palette}/${ref.step}`),
    );
    const dropped = Object.keys(designSystem.palettes.brand).find(
      (step) => !used.has(`brand/${step}`),
    );
    if (!dropped) throw new Error('Test needs a brand step that no semantic color uses');
    const swatch = `foundations/primitives/brand/${dropped}`;
    const userInside = fake.createRectangle();
    byKey(fake.allNodes(), `${swatch}`).appendChild(userInside);
    expect(fake.allNodes().some((node) => keyOf(node) === `${swatch}/swatch`)).toBe(true);

    const smaller = {
      ...designSystem,
      palettes: {
        ...designSystem.palettes,
        brand: Object.fromEntries(
          Object.entries(designSystem.palettes.brand).filter(([step]) => step !== dropped),
        ),
      },
    };
    const report = await runPlugin(smaller);

    expect(userInside.removed).toBe(false);
    expect(fake.allNodes().some((node) => keyOf(node) === `${swatch}/label`)).toBe(true);
    expect(
      fake.variableList.some((v) => keyOf(v) === `primitive:brand/${dropped}` && !v.removed),
    ).toBe(true);
    expect(report.notes.join(' ')).toContain('no longer part of this design system');
  });
});
