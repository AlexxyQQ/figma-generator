import { describe, expect, it } from 'vitest';
import { generate } from '../generate';
import type { Hex } from '../schema';
import { THEME_MODES } from '../schema';
import { cloneData, documentWith, fixturePreset, toMaterialTones } from '../testing/fixture-preset';
import { checkContrast } from './check';
import { contrastRatio } from './ratio';

describe('contrastRatio', () => {
  it('is 21 for black on white and 1 for identical colors', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it('does not depend on the order of the colors', () => {
    expect(contrastRatio('#336699', '#ffeecc')).toBe(contrastRatio('#ffeecc', '#336699'));
  });

  it('matches a known WCAG value', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });
});

describe('checkContrast', () => {
  const results = checkContrast(generate(fixturePreset, documentWith({})));

  it('checks every pair in both light and dark mode', () => {
    for (const mode of THEME_MODES) {
      expect(results.filter((result) => result.mode === mode)).toHaveLength(
        results.length / THEME_MODES.length,
      );
    }
    expect(
      results.some((r) => r.foreground === 'onPrimary' && r.background === 'primaryHover'),
    ).toBe(true);
    expect(results.some((r) => r.foreground === 'text' && r.background === 'surfaceSunken')).toBe(
      true,
    );
  });

  it('requires 4.5 for text and 3 for borders and focus rings', () => {
    for (const result of results) {
      const nonText = result.foreground === 'borderStrong' || result.foreground === 'focusRing';
      expect(result.required).toBe(nonText ? 3 : 4.5);
      expect(result.passes).toBe(result.ratio >= result.required);
    }
  });
});

const BRAND_COLORS: Hex[] = [
  '#ffc800',
  '#ffff00',
  '#00ff00',
  '#ff0000',
  '#0000ff',
  '#ffffff',
  '#000000',
  '#808080',
  '#fafafa',
  '#080808',
  '#6f2dbd',
  '#f87c40',
  '#00d4ff',
  '#ff69b4',
  '#556b2f',
  '#fdf5e6',
];

describe('fixContrast', () => {
  it.each(BRAND_COLORS)('makes every pair pass in both modes for brand %s', (brand) => {
    const fixed = generate(fixturePreset, documentWith({ colors: { brand }, fixContrast: true }));
    const failing = checkContrast(fixed).filter((result) => !result.passes);
    expect(failing).toEqual([]);
  });

  it.each(BRAND_COLORS)('also passes for Material tones with brand %s', (brand) => {
    const fixed = generate(
      toMaterialTones(fixturePreset),
      documentWith({ colors: { brand }, fixContrast: true }),
    );
    expect(checkContrast(fixed).filter((result) => !result.passes)).toEqual([]);
  });

  it('has something to fix: a yellow brand fails without it', () => {
    const plain = generate(fixturePreset, documentWith({ colors: { brand: '#ffc800' } }));
    expect(checkContrast(plain).some((result) => !result.passes)).toBe(true);
  });

  it('never changes the palettes, only which shade a role points to', () => {
    const brand = '#ffc800' as const;
    const plain = generate(fixturePreset, documentWith({ colors: { brand } }));
    const fixed = generate(fixturePreset, documentWith({ colors: { brand }, fixContrast: true }));
    expect(fixed.palettes).toEqual(plain.palettes);
    expect(fixed.semantic).not.toEqual(plain.semantic);
  });

  it('leaves colors alone that already pass', () => {
    const plain = generate(fixturePreset, documentWith({}));
    const fixed = generate(fixturePreset, documentWith({ fixContrast: true }));
    const failedBefore = checkContrast(plain).filter((result) => !result.passes);
    if (failedBefore.length === 0) expect(fixed.semantic).toEqual(plain.semantic);
    expect(checkContrast(fixed).every((result) => result.passes)).toBe(true);
  });

  it('adjusts the background when no foreground can satisfy both backgrounds', () => {
    const preset = cloneData(fixturePreset);
    // A white-ish primary and a black-ish hover: no single color reads on both.
    preset.semantic.light.primary = { palette: 'neutral', step: '100' };
    preset.semantic.light.primaryHover = { palette: 'neutral', step: '900' };
    const fixed = generate(preset, documentWith({ fixContrast: true }));
    expect(checkContrast(fixed).filter((result) => !result.passes)).toEqual([]);
  });
});
