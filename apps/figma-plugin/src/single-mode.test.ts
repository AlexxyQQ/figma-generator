import { describe, expect, it } from 'vitest';
import {
  byKey,
  keyOf,
  makeDesignSystem,
  nodesOfType,
  runPlugin,
  setup,
  snapshotCounts,
} from './testing/scenario';

describe('a plan that allows one mode per collection', () => {
  it('uses separate Semantic Light and Semantic Dark collections and says so', async () => {
    const fake = setup({ modeLimit: 1 });
    const report = await runPlugin();
    const light = byKey(fake.collections, 'semantic');
    const dark = byKey(fake.collections, 'semantic-dark');
    expect([light.name, dark.name]).toEqual(['Semantic Light', 'Semantic Dark']);
    expect(light.modes).toHaveLength(1);
    expect(dark.modes).toHaveLength(1);
    expect(report.notes.join(' ')).toContain('one mode per collection');
  });

  it('puts the dark values in the dark collection, aliased to primitives', async () => {
    const fake = setup({ modeLimit: 1 });
    const designSystem = makeDesignSystem();
    await runPlugin(designSystem);
    const dark = byKey(fake.collections, 'semantic-dark');
    const variable = byKey(fake.variableList, 'semantic-dark:primary');
    expect(variable.collection).toBe(dark);
    const ref = designSystem.semantic.dark.primary;
    const target = fake.variableList.find(
      (v) => v.id === (variable.valuesByMode[dark.defaultModeId] as { id: string }).id,
    );
    expect(target && keyOf(target)).toBe(`primitive:${ref.palette}/${ref.step}`);
  });

  it('binds every component color to the Light collection', async () => {
    const fake = setup({ modeLimit: 1 });
    await runPlugin();
    const light = byKey(fake.collections, 'semantic');
    const dark = byKey(fake.collections, 'semantic-dark');
    const darkIds = new Set(dark.variableIds);
    const lightIds = new Set(light.variableIds);
    const boundIds = nodesOfType(fake, 'COMPONENT').flatMap((component) =>
      [component, ...component.descendants()].flatMap((node) =>
        [...node.fills, ...node.strokes].flatMap((paint) => {
          const bound = (paint as { boundVariables?: { color?: { id: string } } }).boundVariables
            ?.color;
          return bound ? [bound.id] : [];
        }),
      ),
    );
    expect(boundIds.length).toBeGreaterThan(0);
    expect(boundIds.some((id) => darkIds.has(id))).toBe(false);
    expect(boundIds.every((id) => lightIds.has(id))).toBe(true);
  });

  it('does not duplicate anything when run again', async () => {
    const fake = setup({ modeLimit: 1 });
    await runPlugin();
    const before = snapshotCounts(fake);
    await runPlugin();
    expect(snapshotCounts(fake)).toEqual(before);
  });

  it('leaves exactly these collections, with no empty Semantic one behind', async () => {
    const fake = setup({ modeLimit: 1 });
    await runPlugin();
    const names = fake.collections
      .filter((c) => !c.removed)
      .map((c) => c.name)
      .sort();
    expect(names).toEqual([
      'Grid',
      'Layout',
      'Primitives',
      'Semantic Dark',
      'Semantic Light',
      'Typography',
    ]);
  });
});
