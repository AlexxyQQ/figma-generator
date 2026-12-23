import { PRESETS } from '@dsg/presets';
import { describe, expect, it } from 'vitest';
import type { FakeFigma } from './testing/fake-figma';
import {
  byKey,
  keyOf,
  makeDesignSystem,
  nodesOfType,
  resolvedValue,
  runPlugin,
  setup,
  snapshotCounts,
  variableByKey,
} from './testing/scenario';

const textStyles = (fake: FakeFigma) => fake.styles.filter((style) => style.type === 'TEXT');
const gridStyles = (fake: FakeFigma) => fake.styles.filter((style) => style.type === 'GRID');
const keysStartingWith = (fake: FakeFigma, prefix: string) =>
  fake.variableList.filter((variable) => keyOf(variable).startsWith(prefix));

describe.each(PRESETS.map((preset) => [preset.name, preset] as const))('%s', (_name, preset) => {
  const designSystem = makeDesignSystem({}, preset);
  const { typography, spacing, radius, layout } = designSystem;

  it('makes one text style for each step of its own type scale', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    expect(textStyles(fake)).toHaveLength(typography.styles.length);
    for (const { value } of typography.styles) {
      const match = textStyles(fake).some(
        (style) =>
          style.fontSize === value.fontSize &&
          JSON.stringify(style.lineHeight) ===
            JSON.stringify({ unit: 'PIXELS', value: value.lineHeight }),
      );
      expect(match).toBe(true);
    }
  });

  it('keeps the first version’s key for every role, so older files are updated', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    for (const [role, styleId] of Object.entries(typography.roles)) {
      const style = typography.styles.find((candidate) => candidate.id === styleId);
      const sharing = Object.keys(typography.roles).filter(
        (other) => typography.roles[other as keyof typeof typography.roles] === styleId,
      );
      if (sharing.sort()[0] !== role) continue;
      expect(byKey(textStyles(fake), `text-style:${role}`).fontSize).toBe(style?.value.fontSize);
    }
  });

  it('follows variables for font, size, line height and letter spacing', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    for (const { id, value } of typography.styles) {
      const size = variableByKey(fake, `type:${id}/size`);
      expect(resolvedValue(fake, size)).toBe(value.fontSize);
      expect(resolvedValue(fake, variableByKey(fake, `type:${id}/line-height`))).toBe(
        value.lineHeight,
      );
      expect(resolvedValue(fake, variableByKey(fake, `type:${id}/letter-spacing`))).toBe(
        value.letterSpacing,
      );
    }
    for (const style of textStyles(fake)) {
      expect(Object.keys(style.boundVariables).sort()).toEqual(
        ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight'].sort(),
      );
    }
  });

  it('makes a grid style and Grid variables for every breakpoint', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    expect(gridStyles(fake)).toHaveLength(layout.breakpoints.length);
    for (const breakpoint of layout.breakpoints) {
      const [grid] = byKey(gridStyles(fake), `grid-style:${breakpoint.id}`).layoutGrids as {
        count: number;
        gutterSize: number;
        alignment: string;
        offset?: number;
        sectionSize?: number;
      }[];
      expect(grid?.count).toBe(breakpoint.columns);
      expect(grid?.gutterSize).toBe(breakpoint.gutter);
      if (breakpoint.maxWidth === null) {
        expect([grid?.alignment, grid?.offset]).toEqual(['STRETCH', breakpoint.margin]);
      } else {
        expect(grid?.alignment).toBe('CENTER');
        expect(grid?.sectionSize).toBeCloseTo(
          (breakpoint.maxWidth - breakpoint.gutter * (breakpoint.columns - 1)) / breakpoint.columns,
        );
      }
      const columns = variableByKey(fake, `grid:${breakpoint.id}/columns`);
      expect(resolvedValue(fake, columns)).toBe(breakpoint.columns);
      expect(keyOf(variableByKey(fake, `grid:${breakpoint.id}/min-width`))).toBeTruthy();
      expect(
        fake.variableList.some((variable) => keyOf(variable) === `grid:${breakpoint.id}/max-width`),
      ).toBe(breakpoint.maxWidth !== null);
    }
  });

  it('keeps every spacing and radius role variable and adds only the steps that differ', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    for (const [role, stepId] of Object.entries(spacing.roles)) {
      const step = spacing.steps.find((candidate) => candidate.id === stepId);
      expect(resolvedValue(fake, variableByKey(fake, `layout:space/${role}`))).toBe(step?.value);
    }
    for (const [role, stepId] of Object.entries(radius.roles)) {
      const step = radius.steps.find((candidate) => candidate.id === stepId);
      expect(resolvedValue(fake, variableByKey(fake, `layout:radius/${role}`))).toBe(step?.value);
    }
    const ownSteps = spacing.steps.filter(
      (step) => spacing.roles[step.id as keyof typeof spacing.roles] !== step.id,
    );
    expect(keysStartingWith(fake, 'layout:spacing/')).toHaveLength(ownSteps.length);
  });

  it('draws its own steps and grids on the Foundations page', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    const keys = new Set(fake.allNodes().map(keyOf));
    for (const step of spacing.steps)
      expect(keys.has(`foundations/spacing/step/${step.id}`)).toBe(true);
    for (const step of radius.steps)
      expect(keys.has(`foundations/radius/step/${step.id}`)).toBe(true);
    for (const { id } of typography.styles) {
      const groupKeys = [...keys].filter((key) => key.endsWith(`/style/${id}`));
      expect(groupKeys).toHaveLength(1);
    }
    for (const { id } of layout.breakpoints) {
      const sample = byKey(nodesOfType(fake, 'FRAME'), `foundations/grid/breakpoint/${id}/sample`);
      expect(sample.gridStyleId).toBe(byKey(gridStyles(fake), `grid-style:${id}`).id);
    }
  });

  it('creates nothing on a second run and keeps every id', async () => {
    const fake = setup();
    await runPlugin(designSystem);
    const counts = snapshotCounts(fake);
    const ids = () =>
      [...fake.styles, ...fake.variableList].map((item) => `${keyOf(item)}=${item.id}`);
    const before = ids().sort();
    const second = await runPlugin(designSystem);
    expect(second.created).toBe(0);
    expect(snapshotCounts(fake)).toEqual(counts);
    expect(ids().sort()).toEqual(before);
  });

  it('builds on a plan with one mode per collection and one page', async () => {
    const fake = setup({ modeLimit: 1, pageLimit: 1 });
    const report = await runPlugin(designSystem);
    expect(fake.root.children).toHaveLength(1);
    expect(textStyles(fake)).toHaveLength(typography.styles.length);
    expect(report.notes.join(' ')).toContain('one mode per collection');
    const typeCollection = byKey(fake.collections, 'typography');
    expect(typeCollection.modes).toHaveLength(1);
    const hasCompact = typography.styles.some((style) => style.compact);
    expect(report.notes.some((note) => note.includes('smaller sizes for phones'))).toBe(hasCompact);
  });
});
