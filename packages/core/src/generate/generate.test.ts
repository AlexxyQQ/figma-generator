import { describe, expect, it } from 'vitest';
import { resolveColor } from '../contrast';
import type { Preset } from '../schema';
import { designSystemSchema } from '../schema';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { generate } from './index';

const plain = documentWith({});

describe('generate', () => {
  it('gives a design system that matches the schema', () => {
    expect(designSystemSchema.safeParse(generate(fixturePreset, plain)).success).toBe(true);
  });

  it('leaves the preset values alone when nothing is changed', () => {
    const result = generate(fixturePreset, plain);
    expect(result.spacing).toEqual(fixturePreset.spacing);
    expect(result.radius).toEqual(fixturePreset.radius);
    expect(result.shadows).toEqual(fixturePreset.shadows);
    expect(result.components).toEqual(fixturePreset.components);
    expect(result.semantic).toEqual(fixturePreset.semantic);
  });

  it('does not change its inputs and gives the same result every time', () => {
    const presetBefore = cloneData(fixturePreset);
    const document = documentWith({
      colors: { brand: '#ffc800' },
      corners: 'pill',
      density: 'compact',
      shadows: 'strong',
      fixContrast: true,
    });
    const documentBefore = cloneData(document);
    const first = generate(fixturePreset, document);
    expect(generate(fixturePreset, document)).toEqual(first);
    expect(fixturePreset).toEqual(presetBefore);
    expect(document).toEqual(documentBefore);
  });

  it('does not share objects with the preset', () => {
    const result = generate(fixturePreset, plain);
    result.spacing.md = 999;
    result.components.buttonHeight = 1;
    expect(fixturePreset.spacing.md).toBe(12);
    expect(fixturePreset.components.buttonHeight).toBe(40);
  });

  it('throws a clear error when a semantic color points at a missing shade', () => {
    const broken: Preset = {
      ...fixturePreset,
      semantic: {
        ...fixturePreset.semantic,
        light: { ...fixturePreset.semantic.light, text: { palette: 'neutral', step: '123' } },
      },
    };
    expect(() => generate(broken, plain)).toThrow(/text.*neutral\.123/);
  });
});

describe('colors', () => {
  it('uses the exact brand color the user picked', () => {
    const { palettes } = generate(fixturePreset, documentWith({ colors: { brand: '#ffc800' } }));
    expect(Object.values(palettes.brand)).toContain('#ffc800');
  });

  it('makes derived palettes follow the user brand color', () => {
    const before = generate(fixturePreset, plain).palettes.secondary;
    const after = generate(fixturePreset, documentWith({ colors: { brand: '#16a34a' } })).palettes
      .secondary;
    expect(after).not.toEqual(before);
  });

  it('lets a chosen color win over a derived one', () => {
    const { palettes } = generate(
      fixturePreset,
      documentWith({ colors: { secondary: '#ff0000' } }),
    );
    expect(Object.values(palettes.secondary)).toContain('#ff0000');
  });
});

describe('fonts', () => {
  it('applies heading and body fonts to the matching styles', () => {
    const { typography } = generate(
      fixturePreset,
      documentWith({ headingFont: 'Lora', bodyFont: 'Roboto' }),
    );
    expect(typography.display.fontFamily).toBe('Lora');
    expect(typography.headingSm.fontFamily).toBe('Lora');
    expect(typography.bodyMd.fontFamily).toBe('Roboto');
    expect(typography.label.fontFamily).toBe('Roboto');
  });
});

describe('corners', () => {
  it('square makes every radius 0, including full', () => {
    const { radius } = generate(fixturePreset, documentWith({ corners: 'square' }));
    expect(Object.values(radius)).toEqual([0, 0, 0, 0, 0]);
  });

  it('small, medium and large scale the radii in order, keeping none and full', () => {
    const radii = (['small', 'medium', 'large'] as const).map(
      (corners) => generate(fixturePreset, documentWith({ corners })).radius,
    );
    expect(radii.map((radius) => radius.md)).toEqual([4, 8, 12]);
    for (const radius of radii) {
      expect(radius.none).toBe(0);
      expect(radius.full).toBe(9999);
      expect(Number.isInteger(radius.sm) && Number.isInteger(radius.lg)).toBe(true);
    }
  });

  it('pill rounds buttons and badges fully but keeps inputs, cards and checkboxes as designed', () => {
    const result = generate(fixturePreset, documentWith({ corners: 'pill' }));
    expect(result.components.buttonRadius).toBe('full');
    expect(result.components.badgeRadius).toBe('full');
    expect(result.components.inputRadius).toBe(fixturePreset.components.inputRadius);
    expect(result.components.cardRadius).toBe(fixturePreset.components.cardRadius);
    expect(result.components.checkboxRadius).toBe(fixturePreset.components.checkboxRadius);
    expect(result.radius).toEqual(fixturePreset.radius);
  });
});

describe('density', () => {
  const heights = (['compact', 'default', 'comfortable'] as const).map((density) =>
    generate(fixturePreset, documentWith({ density })),
  );

  it('makes spacing and controls smaller when compact and larger when comfortable', () => {
    const [compact, standard, comfortable] = heights;
    expect(compact?.components.buttonHeight).toBe(32);
    expect(standard?.components.buttonHeight).toBe(40);
    expect(comfortable?.components.buttonHeight).toBe(48);
    expect(compact?.spacing.lg).toBe(12);
    expect(comfortable?.spacing.lg).toBe(20);
  });

  it('only produces whole pixels and keeps spacing in order', () => {
    for (const { spacing } of heights) {
      const values = Object.values(spacing);
      expect(values.every(Number.isInteger)).toBe(true);
      expect([...values].sort((a, b) => a - b)).toEqual(values);
    }
  });
});

describe('shadows', () => {
  it('none removes every shadow layer', () => {
    const { shadows } = generate(fixturePreset, documentWith({ shadows: 'none' }));
    expect(Object.values(shadows).every((layers) => layers.length === 0)).toBe(true);
  });

  it('subtle is fainter and strong is darker than the preset, with the same shapes', () => {
    const opacity = (option: 'subtle' | 'strong') =>
      generate(fixturePreset, documentWith({ shadows: option })).shadows.md[0];
    expect(opacity('subtle')?.opacity).toBeLessThan(0.1);
    expect(opacity('strong')?.opacity).toBeGreaterThan(0.1);
    expect(opacity('strong')?.blur).toBe(12);
  });
});

describe('variants', () => {
  const preset: Preset = {
    ...fixturePreset,
    variants: [
      ...fixturePreset.variants,
      {
        id: 'green',
        name: 'Green',
        description: '',
        changes: { colors: { brand: '#16a34a', info: '#123456' }, corners: 'square' },
      },
    ],
  };
  const green = { ...plain, variantId: 'green' };

  it('starts from the variant', () => {
    const result = generate(preset, green);
    expect(Object.values(result.palettes.brand)).toContain('#16a34a');
    expect(result.radius.md).toBe(0);
  });

  it('puts the user changes on top, one color at a time', () => {
    const result = generate(preset, { ...green, changes: { colors: { brand: '#ffc800' } } });
    expect(Object.values(result.palettes.brand)).toContain('#ffc800');
    expect(Object.values(result.palettes.info)).toContain('#123456');
    expect(result.radius.md).toBe(0);
  });

  it('throws a clear error for an unknown variant', () => {
    expect(() => generate(preset, { ...plain, variantId: 'nope' })).toThrow(/no variant "nope"/);
  });
});

describe('primary color', () => {
  const colorsFor = (brand: string) => {
    const { palettes, semantic } = generate(fixturePreset, documentWith({ colors: { brand } }));
    return (mode: 'light' | 'dark', role: 'primary' | 'onPrimary') =>
      resolveColor(palettes, semantic[mode][role]);
  };

  it('is the exact brand color, with readable text', () => {
    const color = colorsFor('#ffc800');
    expect(color('light', 'primary')).toBe('#ffc800');
    expect(color('light', 'onPrimary')).toBe('#000000');
    expect(color('dark', 'primary')).toBe('#ffc800');
  });

  it.each(['#ffffff', '#fafafa'])('stays visible in light mode when the brand is %s', (brand) => {
    expect(colorsFor(brand)('light', 'primary')).not.toBe(brand);
    expect(colorsFor(brand)('dark', 'primary')).toBe(brand);
  });

  it('stays visible in dark mode when the brand is very dark', () => {
    const color = colorsFor('#1a1a40');
    expect(color('light', 'primary')).toBe('#1a1a40');
    expect(color('dark', 'primary')).not.toBe('#1a1a40');
  });
});
