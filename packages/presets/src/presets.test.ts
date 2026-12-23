import {
  changesSchema,
  checkContrast,
  type DesignDocument,
  designSystemSchema,
  generate,
  PALETTE_NAMES,
  type Preset,
  SEMANTIC_ROLES,
  THEME_MODES,
} from '@dsg/core';
import { describe, expect, it } from 'vitest';
import { findPreset, PRESETS } from './index';

const MATERIAL_TONES = [
  0, 4, 6, 10, 12, 17, 20, 22, 24, 30, 40, 50, 60, 70, 80, 87, 90, 92, 94, 95, 96, 98, 99, 100,
];
const OKLCH_STEPS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 1000];

function documentFor(preset: Preset, variantIndex: number): DesignDocument {
  const variant = preset.variants[variantIndex];
  if (!variant) throw new Error('No such variant');
  return {
    schemaVersion: 1,
    name: `${preset.name} ${variant.name}`,
    presetId: preset.id,
    variantId: variant.id,
    presetVersion: preset.version,
    changes: {},
  };
}

it('has unique preset ids that findPreset can look up', () => {
  const ids = PRESETS.map((preset) => preset.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const preset of PRESETS) expect(findPreset(preset.id)).toBe(preset);
  expect(findPreset('does-not-exist')).toBeUndefined();
});

describe.each(PRESETS)('$name', (preset) => {
  it('has four variants, the first with no changes', () => {
    expect(preset.variants).toHaveLength(4);
    expect(preset.variants[0].changes).toEqual({});
  });

  it('has unique variant ids and names', () => {
    expect(new Set(preset.variants.map((variant) => variant.id)).size).toBe(4);
    expect(new Set(preset.variants.map((variant) => variant.name)).size).toBe(4);
  });

  it('sets fonts, corners, density and shadows so variants differ in more than hue', () => {
    const signatures = preset.variants.map((variant) =>
      JSON.stringify([
        variant.changes.headingFont,
        variant.changes.bodyFont,
        variant.changes.corners,
        variant.changes.density,
        variant.changes.shadows,
      ]),
    );
    expect(new Set(signatures).size).toBe(4);
    for (const variant of preset.variants.slice(1)) {
      const { changes } = variant;
      expect(changes.headingFont, variant.id).toBeDefined();
      expect(changes.corners, variant.id).toBeDefined();
      expect(changes.density, variant.id).toBeDefined();
      expect(changes.shadows, variant.id).toBeDefined();
    }
  });

  it('points every semantic color at a palette step that exists', () => {
    const generated = generate(preset, documentFor(preset, 0));
    for (const mode of THEME_MODES) {
      expect(Object.keys(preset.semantic[mode]).sort()).toEqual([...SEMANTIC_ROLES].sort());
      for (const [role, ref] of Object.entries(preset.semantic[mode])) {
        expect(generated.palettes[ref.palette][ref.step], `${mode} ${role}`).toBeDefined();
      }
    }
  });

  it('only uses steps that its color method offers', () => {
    const allowed = (preset.colorMethod === 'materialTones' ? MATERIAL_TONES : OKLCH_STEPS).map(
      String,
    );
    for (const mode of THEME_MODES) {
      for (const ref of Object.values(preset.semantic[mode])) {
        expect(allowed).toContain(ref.step);
      }
    }
  });

  it('seeds every palette', () => {
    expect(Object.keys(preset.seeds).sort()).toEqual([...PALETTE_NAMES].sort());
  });

  it('only references named radius, spacing and shadow tokens in components', () => {
    const { components } = preset;
    expect(preset.spacing).toHaveProperty(components.controlPaddingX);
    expect(preset.spacing).toHaveProperty(components.cardPadding);
    expect(preset.radius).toHaveProperty(components.buttonRadius);
    expect(preset.radius).toHaveProperty(components.inputRadius);
    expect(preset.radius).toHaveProperty(components.cardRadius);
    expect(preset.shadows).toHaveProperty(components.cardShadow);
    expect(preset.typography).toHaveProperty(components.buttonText);
  });

  describe.each(preset.variants.map((variant, index) => ({ variant, index })))(
    'variant $variant.name',
    ({ variant, index }) => {
      it('has valid changes', () => {
        expect(changesSchema.safeParse(variant.changes).success).toBe(true);
      });

      it('generates a valid design system', () => {
        const result = designSystemSchema.safeParse(generate(preset, documentFor(preset, index)));
        expect(result.error?.issues).toBeUndefined();
      });

      // Without fixContrast: the shades themselves must already be readable.
      it('has no failing contrast pairs', () => {
        const failing = checkContrast(generate(preset, documentFor(preset, index))).filter(
          (result) => !result.passes,
        );
        expect(failing).toEqual([]);
      });
    },
  );
});

describe('Material-style', () => {
  const material = findPreset('material');

  it('is named Material-style, not Material Design', () => {
    expect(material?.name).toBe('Material-style');
    expect(material?.colorMethod).toBe('materialTones');
  });

  it('says plainly that it is not affiliated with Google', () => {
    expect(material?.disclaimer).toContain('Inspired by Material Design');
    expect(material?.disclaimer).toContain('Not affiliated with or endorsed by Google');
  });
});
