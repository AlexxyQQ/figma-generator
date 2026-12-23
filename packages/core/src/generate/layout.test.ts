import { describe, expect, it } from 'vitest';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { generate } from './index';
import { checkLayout, columnWidth, LayoutError } from './layout';

const { breakpoints } = fixturePreset.layout;
const layoutOf = (overrides: Record<string, object>) => documentWith({ layout: { overrides } });

describe('columnWidth', () => {
  const [compact] = breakpoints;
  it('takes margins and gutters off the width', () => {
    if (!compact) throw new Error('fixture');
    // 360 - 2 * 16 - 3 * 16 = 280, over 4 columns
    expect(columnWidth(compact, 360)).toBe(70);
  });

  it('stops growing at the maximum width', () => {
    const large = breakpoints[3];
    if (!large) throw new Error('fixture');
    const widest = (large.maxWidth ?? 0) + 2 * large.margin;
    expect(columnWidth(large, 3000)).toBe(columnWidth(large, widest));
    expect(columnWidth(large, widest - 1)).toBeLessThan(columnWidth(large, widest));
  });

  it('keeps the side margins outside the maximum width', () => {
    const large = breakpoints[3];
    if (!large?.maxWidth) throw new Error('fixture');
    const { columns, gutter, maxWidth } = large;
    expect(columnWidth(large, 3000) * columns + gutter * (columns - 1)).toBeCloseTo(maxWidth);
  });
});

describe('checkLayout', () => {
  it('accepts the breakpoints of the style', () => {
    expect(checkLayout(breakpoints)).toBeNull();
  });

  it('names the breakpoint whose start is not wider than the one before', () => {
    const broken = cloneData(breakpoints);
    const second = broken[1];
    if (second) second.minWidth = 0;
    expect(checkLayout(broken)).toMatch(/"Medium".*not wider than "Compact"/);
  });

  it('wants the first breakpoint to start at 0', () => {
    const broken = cloneData(breakpoints);
    const first = broken[0];
    if (first) first.minWidth = 100;
    expect(checkLayout(broken)).toMatch(/"Compact".*start at 0px/);
  });

  it('checks the first breakpoint at 320px', () => {
    const broken = cloneData(breakpoints);
    const first = broken[0];
    if (first) first.columns = 24;
    expect(checkLayout(broken)).toMatch(/"Compact".*320px/);
  });

  it('checks every other breakpoint at its own start', () => {
    const broken = cloneData(breakpoints);
    const second = broken[1];
    if (second) second.margin = 300;
    expect(checkLayout(broken)).toMatch(/"Medium".*600px/);
  });
});

describe('layout changes', () => {
  it('merges per breakpoint, keeping the other fields', () => {
    const { breakpoints: result } = generate(
      fixturePreset,
      layoutOf({ medium: { columns: 6 } }),
    ).layout;
    expect(result[1]).toEqual({ ...breakpoints[1], columns: 6 });
    expect(result[2]).toEqual(breakpoints[2]);
  });

  it('keeps a variant override when the user changes another field of the same breakpoint', () => {
    const preset = cloneData(fixturePreset);
    const variant = preset.variants[0];
    if (variant) variant.changes = { layout: { overrides: { medium: { columns: 6 } } } };
    const result = generate(preset, layoutOf({ medium: { gutter: 8 } })).layout.breakpoints[1];
    expect(result).toMatchObject({ columns: 6, gutter: 8 });
  });

  it('rejects a bad combination with a message for the user', () => {
    const attempt = () => generate(fixturePreset, layoutOf({ compact: { columns: 24 } }));
    expect(attempt).toThrow(LayoutError);
    expect(attempt).toThrow(/"Compact"/);
  });

  it('ignores unknown breakpoint ids', () => {
    const overrides = JSON.parse(
      '{"nope":{"columns":1},"__proto__":{"columns":1},"constructor":{"columns":1},"toString":{"columns":1}}',
    );
    expect(generate(fixturePreset, layoutOf(overrides)).layout).toEqual(fixturePreset.layout);
  });
});
