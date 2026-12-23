import type { DesignSystem } from '@dsg/core';
import { describe, expect, it } from 'vitest';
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

const BREAKPOINTS = [
  { id: 'phone', label: 'Phone', minWidth: 0, columns: 4, gutter: 16, margin: 20, maxWidth: null },
  {
    id: 'wide',
    label: 'Wide',
    minWidth: 1200,
    columns: 12,
    gutter: 24,
    margin: 32,
    maxWidth: 1128,
  },
] as const;

function withBreakpoints(): DesignSystem {
  const base = makeDesignSystem();
  const device = { mobile: 'mobile', desktop: 'desktop' } as const;
  return {
    ...base,
    layout: {
      breakpoints: BREAKPOINTS.map((point) => ({
        ...point,
        device: point.id === 'phone' ? device.mobile : device.desktop,
      })),
    },
  };
}

type Grid = {
  pattern: string;
  alignment: string;
  count: number;
  gutterSize: number;
  offset?: number;
  sectionSize?: number;
  boundVariables?: Record<string, { id: string }>;
};
const gridOf = (fake: ReturnType<typeof setup>, id: string) =>
  (byKey(fake.styles, `grid-style:${id}`).layoutGrids as Grid[])[0] as Grid;

describe('grid styles', () => {
  it('stretches columns between the margins when there is no maximum width', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    expect(gridOf(fake, 'phone')).toMatchObject({
      pattern: 'COLUMNS',
      alignment: 'STRETCH',
      count: 4,
      gutterSize: 16,
      offset: 20,
    });
    expect(byKey(fake.styles, 'grid-style:phone').name).toBe('Grid/Phone');
  });

  it('centers fixed-size columns when there is a maximum width', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const grid = gridOf(fake, 'wide');
    expect(grid.alignment).toBe('CENTER');
    expect(grid.sectionSize).toBeCloseTo((1128 - 24 * 11) / 12);
    expect(grid.offset).toBeUndefined();
  });

  it('binds columns, gutter and margin to the Grid variables', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const bound = gridOf(fake, 'phone').boundVariables ?? {};
    expect(bound.count?.id).toBe(variableByKey(fake, 'grid:phone/columns').id);
    expect(bound.gutterSize?.id).toBe(variableByKey(fake, 'grid:phone/gutter').id);
    expect(bound.offset?.id).toBe(variableByKey(fake, 'grid:phone/margin').id);
    expect(Object.keys(gridOf(fake, 'wide').boundVariables ?? {}).sort()).toEqual([
      'count',
      'gutterSize',
    ]);
  });

  it('keeps plain numbers for the fields Figma refuses, and says so', async () => {
    const fake = setup();
    const bind = fake.variables.setBoundVariableForLayoutGrid;
    fake.variables.setBoundVariableForLayoutGrid = (grid, field, variable) => {
      if (field !== 'count') throw new Error('Only count can be bound');
      return bind(grid, field, variable);
    };
    const report = await runPlugin(withBreakpoints());
    const grid = gridOf(fake, 'phone');
    expect(Object.keys(grid.boundVariables ?? {})).toEqual(['count']);
    expect([grid.gutterSize, grid.offset]).toEqual([16, 20]);
    expect(report.notes.join(' ')).toContain('Figma did not accept variables on some layout grid');
  });

  it('keeps a plain grid when Figma refuses the bound one as a whole', async () => {
    const fake = setup();
    const create = fake.createGridStyle;
    fake.createGridStyle = () => {
      const style = create();
      const original = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(style), 'layoutGrids');
      Object.defineProperty(style, 'layoutGrids', {
        get: () => original?.get?.call(style),
        set: (value: Grid[]) => {
          if (value[0]?.boundVariables && Object.keys(value[0].boundVariables).length > 0) {
            throw new Error('Figma refuses');
          }
          original?.set?.call(style, value);
        },
      });
      return style;
    };
    const report = await runPlugin(withBreakpoints());
    expect(gridOf(fake, 'phone').count).toBe(4);
    expect(gridOf(fake, 'phone').boundVariables).toBeUndefined();
    expect(report.notes.join(' ')).toContain('layout grid');
  });

  it('is updated in place when the breakpoints change, and unused ones are left', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const style = byKey(fake.styles, 'grid-style:phone');
    const counts = snapshotCounts(fake);
    const changed = withBreakpoints();
    const next = {
      ...changed,
      layout: {
        breakpoints: changed.layout.breakpoints
          .filter((point) => point.id === 'phone')
          .map((point) => ({ ...point, columns: 6 })),
      },
    };
    const report = await runPlugin(next);
    expect(byKey(fake.styles, 'grid-style:phone')).toBe(style);
    expect(gridOf(fake, 'phone').count).toBe(6);
    expect(fake.styles.filter((candidate) => candidate.type === 'GRID')).toHaveLength(2);
    expect(snapshotCounts(fake).styles).toBe(counts.styles);
    expect(report.notes.join(' ')).toContain('1 grid styles from an earlier run');
  });
});

describe('grid variables', () => {
  it('holds columns, gutter, margin and widths per breakpoint in one Grid collection', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const collection = byKey(fake.collections, 'grid');
    expect(collection.name).toBe('Grid');
    const read = (key: string) => resolvedValue(fake, variableByKey(fake, key));
    expect(read('grid:wide/columns')).toBe(12);
    expect(read('grid:wide/gutter')).toBe(24);
    expect(read('grid:wide/margin')).toBe(32);
    expect(read('grid:wide/min-width')).toBe(1200);
    expect(read('grid:wide/max-width')).toBe(1128);
    expect(variableByKey(fake, 'grid:wide/columns').name).toBe('Wide/columns');
  });

  it('makes no maximum-width variable for a breakpoint without one', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    expect(fake.variableList.some((variable) => keyOf(variable) === 'grid:phone/max-width')).toBe(
      false,
    );
  });

  it('updates values in place on a second run', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const columns = variableByKey(fake, 'grid:phone/columns');
    const changed = withBreakpoints();
    await runPlugin({
      ...changed,
      layout: {
        breakpoints: changed.layout.breakpoints.map((point) =>
          point.id === 'phone' ? { ...point, columns: 8 } : point,
        ),
      },
    });
    expect(variableByKey(fake, 'grid:phone/columns')).toBe(columns);
    expect(resolvedValue(fake, columns)).toBe(8);
  });
});

describe('the grid section of Foundations', () => {
  it('shows a frame per breakpoint with its grid style and numbers', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const frames = nodesOfType(fake, 'FRAME');
    const sample = byKey(frames, 'foundations/grid/breakpoint/wide/sample');
    expect(sample.gridStyleId).toBe(byKey(fake.styles, 'grid-style:wide').id);
    expect(sample.width).toBe(1128 + 64);
    const label = fake
      .allNodes()
      .find((node) => keyOf(node) === 'foundations/grid/breakpoint/wide/label');
    expect(label?.characters).toBe(
      'Wide · from 1200px · 12 columns · gutter 24px · margin 32px · max width 1128px',
    );
  });

  it('removes the frame of a breakpoint that is gone', async () => {
    const fake = setup();
    await runPlugin(withBreakpoints());
    const changed = withBreakpoints();
    await runPlugin({
      ...changed,
      layout: { breakpoints: [changed.layout.breakpoints[0] as never] },
    });
    expect(fake.allNodes().some((node) => keyOf(node) === 'foundations/grid/breakpoint/wide')).toBe(
      false,
    );
  });
});
