import type { DesignSystem } from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { describe, expect, it } from 'vitest';
import type { FakeFigma } from './testing/fake-figma';
import {
  byKey,
  keyOf,
  makeDesignSystem,
  resolvedValue,
  runPlugin,
  setup,
  snapshotCounts,
  variableByKey,
} from './testing/scenario';

const textKeys = (fake: FakeFigma) =>
  fake.styles
    .filter((style) => style.type === 'TEXT')
    .map(keyOf)
    .sort();

/** What the first version of the plugin left in a file: no typography or grid items, plain text styles. */
function makeOldFile(fake: FakeFigma): void {
  for (const key of ['typography', 'grid']) byKey(fake.collections, key).remove();
  for (const style of fake.styles) {
    if (style.type === 'GRID') style.remove();
    if (style.type === 'TEXT') {
      style.boundVariables = {};
      style.setPluginData('dsg.name', '');
    }
  }
}

describe('a file made by the first version of the plugin', () => {
  it('keeps its text styles, updates them and adds the new items', async () => {
    const fake = setup();
    const designSystem = makeDesignSystem();
    await runPlugin(designSystem);
    const before = snapshotCounts(fake);
    const ids = fake.styles.filter((s) => s.type === 'TEXT').map((s) => `${keyOf(s)}=${s.id}`);
    makeOldFile(fake);

    const report = await runPlugin(designSystem);

    expect(snapshotCounts(fake)).toEqual(before);
    expect(fake.styles.filter((s) => s.type === 'TEXT').map((s) => `${keyOf(s)}=${s.id}`)).toEqual(
      ids,
    );
    expect(Object.keys(byKey(fake.styles, 'text-style:bodyMd').boundVariables)).toHaveLength(5);
    expect(report.created).toBeGreaterThan(0);
  });

  it('keeps a text style the user had renamed, on this run and the next', async () => {
    const fake = setup();
    await runPlugin();
    makeOldFile(fake);
    byKey(fake.styles, 'text-style:display').name = 'My hero';

    await runPlugin();
    await runPlugin(makeDesignSystem({}, PRESETS[1]));

    expect(byKey(fake.styles, 'text-style:display').name).toBe('My hero');
  });

  it('gives an untouched old text style its new name', async () => {
    const fake = setup();
    await runPlugin();
    const wanted = byKey(fake.styles, 'text-style:headingLg').name;
    makeOldFile(fake);
    byKey(fake.styles, 'text-style:headingLg').name = 'Heading/Large';

    await runPlugin();

    expect(byKey(fake.styles, 'text-style:headingLg').name).toBe(wanted);
  });

  it('keeps the old role variables and their ids', async () => {
    const fake = setup();
    await runPlugin();
    const idsOf = () =>
      fake.variableList
        .filter((variable) => /^layout:(space|radius)\//.test(keyOf(variable)))
        .map((variable) => `${keyOf(variable)}=${variable.id}`);
    const before = idsOf();
    await runPlugin();
    expect(idsOf()).toEqual(before);
    expect(before.length).toBeGreaterThan(0);
  });
});

describe('switching to another style', () => {
  const others = PRESETS.slice(1);

  it.each(others.map((preset) => [preset.name, preset] as const))(
    'updates the text styles of Minimal in place for %s',
    async (_name, preset) => {
      const fake = setup();
      await runPlugin(makeDesignSystem());
      const first = new Map(
        fake.styles.filter((s) => s.type === 'TEXT').map((s) => [keyOf(s), s.id]),
      );
      const next = makeDesignSystem({}, preset);
      const report = await runPlugin(next);

      const fresh = setup();
      await runPlugin(next);
      const wanted = new Set(textKeys(fresh));
      const total = new Set([...first.keys(), ...wanted]);
      expect(textKeys(fake)).toEqual([...total].sort());
      for (const key of wanted) {
        if (first.has(key)) expect(byKey(fake.styles, key).id).toBe(first.get(key));
      }
      const left = [...first.keys()].filter((key) => !wanted.has(key)).length;
      expect(report.notes.some((note) => note.includes(`${left} text styles`))).toBe(left > 0);
      expect(
        fake.styles
          .filter((s) => s.type === 'TEXT' && wanted.has(keyOf(s)))
          .map((s) => s.name)
          .sort(),
      ).toEqual(
        fresh.styles
          .filter((s) => s.type === 'TEXT')
          .map((s) => s.name)
          .sort(),
      );
    },
  );

  it('leaves a style the user renamed alone', async () => {
    const fake = setup();
    await runPlugin(makeDesignSystem());
    byKey(fake.styles, 'text-style:display').name = 'My hero';
    const other = PRESETS[1];
    if (!other) throw new Error('Needs a second style');
    await runPlugin(makeDesignSystem({}, other));
    expect(byKey(fake.styles, 'text-style:display').name).toBe('My hero');
  });
});

describe('a scale whose steps are not named like the roles', () => {
  const base = makeDesignSystem();
  const names = Object.keys(base.spacing.roles);
  const own: DesignSystem = {
    ...base,
    spacing: {
      ...base.spacing,
      steps: base.spacing.steps.map((step, index) => ({
        ...step,
        id: `s${index + 1}`,
        label: `Step ${index + 1}`,
      })),
      roles: Object.fromEntries(names.map((role, index) => [role, `s${index + 1}`])) as never,
    },
    radius: {
      steps: [
        { id: 'r-small', label: 'Small', value: 6 },
        { id: 'r-big', label: 'Big', value: 20 },
      ],
      roles: { none: 'r-small', sm: 'r-small', md: 'r-small', lg: 'r-big', full: 'r-big' },
    },
  };

  it('adds a variable per step and makes the role variables aliases of them', async () => {
    const fake = setup();
    await runPlugin(base);
    const role = variableByKey(fake, 'layout:space/md');
    const id = role.id;
    await runPlugin(own);

    expect(variableByKey(fake, 'layout:space/md')).toBe(role);
    expect(role.id).toBe(id);
    const step = variableByKey(fake, 'layout:spacing/s4');
    expect(step.name).toBe('spacing/Step 4');
    const stored = role.valuesByMode[role.collection.defaultModeId] as { id: string };
    expect(stored).toEqual({ type: 'VARIABLE_ALIAS', id: step.id });
    expect(resolvedValue(fake, role)).toBe(own.spacing.steps[3]?.value);
  });

  it('turns a role back into a plain value when its step has no variable of its own', async () => {
    const fake = setup();
    await runPlugin(own);
    await runPlugin(base);
    const role = variableByKey(fake, 'layout:space/md');
    expect(typeof role.valuesByMode[role.collection.defaultModeId]).toBe('number');
  });

  it('names radius steps apart from the radius roles', async () => {
    const fake = setup();
    await runPlugin(own);
    expect(variableByKey(fake, 'layout:radius-step/r-big').name).toBe('corner/Big');
    expect(variableByKey(fake, 'layout:radius/full').name).toBe('radius/full');
    expect(resolvedValue(fake, variableByKey(fake, 'layout:radius/full'))).toBe(20);
    const names = fake.variableList.map((variable) => `${variable.collection.id}/${variable.name}`);
    expect(new Set(names).size).toBe(names.length);
  });

  it('draws the foundations from the steps, bound to the step variables', async () => {
    const fake = setup();
    await runPlugin(own);
    const bar = fake.allNodes().find((node) => keyOf(node) === 'foundations/spacing/step/s3/bar');
    expect(bar?.boundVariables.width?.id).toBe(variableByKey(fake, 'layout:spacing/s3').id);
    const tile = fake
      .allNodes()
      .find((node) => keyOf(node) === 'foundations/radius/step/r-big/tile');
    expect(tile?.boundVariables.cornerRadius?.id).toBe(
      variableByKey(fake, 'layout:radius-step/r-big').id,
    );
  });

  it('adds border width and duration variables', async () => {
    const fake = setup();
    await runPlugin(own);
    for (const { id, value } of own.border.widths.steps) {
      expect(resolvedValue(fake, variableByKey(fake, `layout:border/${id}`))).toBe(value);
    }
    for (const { id, value } of own.motion.durations.steps) {
      expect(resolvedValue(fake, variableByKey(fake, `layout:motion/${id}`))).toBe(value);
    }
  });
});
