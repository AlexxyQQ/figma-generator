import { describe, expect, it } from 'vitest';
import { oklchFromHex } from '../color/oklch';
import { checkContrast, resolveColor } from '../contrast';
import type { DesignSystem, Hex, Preset } from '../schema';
import { designSystemSchema, PALETTE_NAMES, THEME_MODES } from '../schema';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { generate } from './index';

/** The fixture with every shade written out, under step names that are not numbers. */
function fixedFixture(): Preset {
  const source = generate(fixturePreset, documentWith({}));
  const names: Record<string, Record<string, string>> = {};
  const palettes = Object.fromEntries(
    PALETTE_NAMES.map((palette) => {
      const entries = Object.entries(source.palettes[palette]);
      names[palette] = Object.fromEntries(entries.map(([step], index) => [step, `tone-${index}`]));
      return [
        palette,
        Object.fromEntries(entries.map(([step, hex]) => [names[palette]?.[step], hex])),
      ];
    }),
  ) as DesignSystem['palettes'];
  const preset = cloneData(fixturePreset);
  for (const mode of THEME_MODES) {
    for (const color of Object.values(preset.semantic[mode])) {
      color.step = names[color.palette]?.[color.step] ?? color.step;
    }
  }
  return { ...preset, colorMethod: 'fixed', palettes };
}

const fixed = fixedFixture();
const original = generate(fixed, documentWith({}));
const failing = (design: DesignSystem) => checkContrast(design).filter((result) => !result.passes);

function lightnessCurve(palette: Record<string, Hex>): number[] {
  return Object.values(palette).map((hex) => oklchFromHex(hex).lightness);
}

describe('fixed palettes', () => {
  it('give back the style’s exact colors when nothing changes', () => {
    expect(original.palettes).toEqual(fixed.palettes);
    expect(original.semantic).toEqual(fixed.semantic);
  });

  it('count picking the style’s own color again as no change', () => {
    const result = generate(fixed, documentWith({ colors: { brand: fixed.seeds.brand as Hex } }));
    expect(result.palettes).toEqual(fixed.palettes);
  });

  it('regenerate only the palettes that follow the brand when the brand changes', () => {
    const result = generate(fixed, documentWith({ colors: { brand: '#6f2dbd' } }));
    const changed = PALETTE_NAMES.filter(
      (name) => JSON.stringify(result.palettes[name]) !== JSON.stringify(original.palettes[name]),
    );
    expect(changed).toEqual(['brand', 'secondary', 'neutral']);
  });

  it('regenerate only the palette that was changed', () => {
    const result = generate(fixed, documentWith({ colors: { danger: '#b91c1c' } }));
    for (const name of PALETTE_NAMES) {
      const same =
        JSON.stringify(result.palettes[name]) === JSON.stringify(original.palettes[name]);
      expect(same, name).toBe(name !== 'danger');
    }
  });

  it('keep the step names, their order and the lightness curve', () => {
    const result = generate(fixed, documentWith({ colors: { brand: '#6f2dbd' } }));
    expect(Object.keys(result.palettes.brand)).toEqual(Object.keys(original.palettes.brand));
    lightnessCurve(result.palettes.brand).forEach((lightness, index) => {
      expect(lightness).toBeCloseTo(lightnessCurve(original.palettes.brand)[index] ?? 0, 1);
    });
  });

  it('put the exact color in the palette and keep it strictly ordered', () => {
    const brand = '#6f2dbd';
    const palette = generate(fixed, documentWith({ colors: { brand } })).palettes.brand;
    expect(Object.values(palette)).toContain(brand);
    const curve = lightnessCurve(palette);
    curve.slice(1).forEach((lightness, index) => {
      expect(lightness).toBeLessThan(curve[index] ?? 0);
    });
  });

  it('make primary use the exact brand color', () => {
    const brand = '#6f2dbd';
    const result = generate(fixed, documentWith({ colors: { brand } }));
    expect(resolveColor(result.palettes, result.semantic.light.primary)).toBe(brand);
  });

  it('pass contrast with the fix on for any brand color', { timeout: 30_000 }, () => {
    let seed = 12345;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let count = 0; count < 300; count += 1) {
      const channel = () =>
        Math.floor(random() * 256)
          .toString(16)
          .padStart(2, '0');
      const brand = `#${channel()}${channel()}${channel()}` as Hex;
      const result = generate(fixed, documentWith({ colors: { brand }, fixContrast: true }));
      expect(failing(result), brand).toEqual([]);
      expect(designSystemSchema.safeParse(result).success, brand).toBe(true);
    }
  });

  it('fail loudly when the style has no palettes', () => {
    const broken: Preset = { ...fixed, palettes: undefined };
    expect(() => generate(broken, documentWith({}))).toThrow('needs palettes');
  });
});
