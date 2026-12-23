import { describe, expect, it } from 'vitest';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { generate } from './index';

const spacing = (changes: Parameters<typeof documentWith>[0]) =>
  generate(fixturePreset, documentWith(changes)).spacing;
const values = (changes: Parameters<typeof documentWith>[0]) =>
  spacing(changes).steps.map((step) => step.value);

describe('spacing', () => {
  it('rescales every step from the base of the style', () => {
    expect(spacing({ spacing: { base: 8 } }).base).toBe(8);
    expect(values({ spacing: { base: 8 } })).toEqual([4, 8, 16, 24, 32, 48, 64, 96]);
    expect(values({ spacing: { base: 5 } })).toEqual(
      [2.5, 5, 10, 15, 20, 30, 40, 60].map(Math.round),
    );
  });

  it('works together with density', () => {
    expect(values({ spacing: { base: 8 }, density: 'comfortable' })).toEqual(
      [4, 8, 16, 24, 32, 48, 64, 96].map((value) => Math.round(value * 1.25)),
    );
  });

  it('lets a single step win over base and density', () => {
    const result = values({ spacing: { base: 8, overrides: { md: 13 } }, density: 'compact' });
    expect(result[3]).toBe(13);
    expect(result[4]).toBe(24);
  });

  it('keeps different steps different when rounding would merge them', () => {
    const preset = cloneData(fixturePreset);
    preset.spacing.steps = preset.spacing.steps.map((step, index) => ({
      ...step,
      value: 2 + index,
    }));
    const result = generate(preset, documentWith({ density: 'compact' })).spacing.steps.map(
      (step) => step.value,
    );
    expect(result.every((value, index) => index === 0 || value > (result[index - 1] ?? 0))).toBe(
      true,
    );
  });

  it('ignores unknown step ids', () => {
    const overrides = JSON.parse('{"nope":1,"__proto__":1,"constructor":1,"toString":1}');
    expect(values({ spacing: { overrides } })).toEqual(values({}));
  });
});
