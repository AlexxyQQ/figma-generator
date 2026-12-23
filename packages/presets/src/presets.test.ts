import {
  changesSchema,
  checkContrast,
  type DesignDocument,
  DOCUMENT_VERSION,
  designSystemSchema,
  generate,
  type Hex,
  PALETTE_NAMES,
  type PaletteName,
  type Preset,
  SEMANTIC_ROLES,
  THEME_MODES,
  typeStyleFor,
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
    schemaVersion: DOCUMENT_VERSION,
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

  it('keeps gray fills visible on the page and on white rows', () => {
    for (const mode of THEME_MODES) {
      const { background, surface, surfaceSunken } = preset.semantic[mode];
      expect(surfaceSunken, mode).not.toEqual(background);
      expect(surfaceSunken, mode).not.toEqual(surface);
    }
  });

  it('only uses steps that its color method offers', () => {
    const offered = (palette: PaletteName): string[] => {
      if (preset.colorMethod === 'fixed') return Object.keys(preset.palettes?.[palette] ?? {});
      return (preset.colorMethod === 'materialTones' ? MATERIAL_TONES : OKLCH_STEPS).map(String);
    };
    for (const mode of THEME_MODES) {
      for (const ref of Object.values(preset.semantic[mode])) {
        expect(offered(ref.palette)).toContain(ref.step);
      }
    }
  });

  it('has hex colors in every palette of a fixed style, and none otherwise', () => {
    if (preset.colorMethod !== 'fixed') {
      expect(preset.palettes).toBeUndefined();
      return;
    }
    for (const name of PALETTE_NAMES) {
      const shades = Object.values(preset.palettes?.[name] ?? {});
      expect(shades.length, name).toBeGreaterThan(1);
      for (const hex of shades) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('has roles that point at real type, spacing and radius steps', () => {
    const ids = (list: { id: string }[]) => list.map((step) => step.id);
    for (const id of Object.values(preset.typography.roles)) {
      expect(ids(preset.typography.styles)).toContain(id);
    }
    for (const id of Object.values(preset.spacing.roles)) {
      expect(ids(preset.spacing.steps)).toContain(id);
    }
    for (const id of Object.values(preset.radius.roles)) {
      expect(ids(preset.radius.steps)).toContain(id);
    }
    expect(new Set(ids(preset.typography.styles)).size).toBe(preset.typography.styles.length);
  });

  it('has sane text sizes, with phone sizes no larger than the full size', () => {
    for (const { id, value, compact } of preset.typography.styles) {
      expect(value.lineHeight, id).toBeGreaterThanOrEqual(value.fontSize);
      if (!compact) continue;
      expect(compact.fontSize, id).toBeLessThanOrEqual(value.fontSize);
      expect(compact.lineHeight, id).toBeGreaterThanOrEqual(compact.fontSize);
    }
  });

  it('has breakpoints that start at 0 and get wider', () => {
    const widths = preset.layout.breakpoints.map((breakpoint) => breakpoint.minWidth);
    expect(widths[0]).toBe(0);
    for (let index = 1; index < widths.length; index += 1) {
      expect(widths[index]).toBeGreaterThan(widths[index - 1] ?? 0);
    }
  });

  it('seeds every palette', () => {
    expect(Object.keys(preset.seeds).sort()).toEqual([...PALETTE_NAMES].sort());
  });

  it('only references named radius, spacing and shadow tokens in components', () => {
    const { components } = preset;
    expect(preset.spacing.roles).toHaveProperty(components.controlPaddingX);
    expect(preset.spacing.roles).toHaveProperty(components.cardPadding);
    expect(preset.radius.roles).toHaveProperty(components.buttonRadius);
    expect(preset.radius.roles).toHaveProperty(components.inputRadius);
    expect(preset.radius.roles).toHaveProperty(components.cardRadius);
    expect(preset.shadows).toHaveProperty(components.cardShadow);
    expect(preset.typography.roles).toHaveProperty(components.buttonText);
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

describe('Material-style type scale', () => {
  const material = findPreset('material') as Preset;

  it('has the 15 Material 3 styles in five groups', () => {
    const { styles } = material.typography;
    expect(styles).toHaveLength(15);
    expect([...new Set(styles.map((style) => style.group))]).toEqual([
      'Display',
      'Headline',
      'Title',
      'Body',
      'Label',
    ]);
  });

  // The values the nine roles had before the scale grew to 15.
  it.each([
    ['display', 45, 52, 0, 400],
    ['headingLg', 32, 40, 0, 400],
    ['headingMd', 24, 32, 0, 400],
    ['headingSm', 22, 28, 0, 400],
    ['bodyLg', 16, 24, 0.5, 400],
    ['bodyMd', 14, 20, 0.25, 400],
    ['bodySm', 12, 16, 0.4, 400],
    ['label', 14, 20, 0.1, 500],
    ['caption', 11, 16, 0.5, 500],
  ] as const)(
    'keeps the old values for %s',
    (role, fontSize, lineHeight, letterSpacing, fontWeight) => {
      const design = generate(material, documentFor(material, 0));
      expect(typeStyleFor(design, role).value).toMatchObject({
        fontSize,
        lineHeight,
        letterSpacing,
        fontWeight,
      });
    },
  );

  it('has its own window size classes', () => {
    const widths = material.layout.breakpoints.map((breakpoint) => breakpoint.minWidth);
    expect(widths).toEqual([0, 600, 840, 1200, 1600]);
  });
});

describe('Carbon-style and Cupertino-style', () => {
  const carbon = findPreset('carbon') as Preset;
  const cupertino = findPreset('cupertino') as Preset;

  it.each([
    [carbon, 'Carbon-style', 'IBM'],
    [cupertino, 'Cupertino-style', 'Apple'],
  ])('%#: says it is not affiliated with its owner', (preset, name, owner) => {
    expect(preset.name).toBe(name);
    expect(preset.disclaimer).toContain('Not affiliated with or endorsed by');
    expect(preset.disclaimer).toContain(owner);
  });

  it('keeps Carbon’s own step names and exact colors', () => {
    expect(Object.keys(carbon.palettes?.brand ?? {})).toHaveLength(10);
    const design = generate(carbon, documentFor(carbon, 0));
    expect(design.palettes).toEqual(carbon.palettes);
    expect(design.palettes.brand['60']).toBe('#0f62fe');
  });

  it('keeps Carbon’s published grid', () => {
    const grid = carbon.layout.breakpoints.map((breakpoint) => [
      breakpoint.minWidth,
      breakpoint.columns,
    ]);
    expect(grid).toEqual([
      [0, 4],
      [672, 8],
      [1056, 16],
      [1312, 16],
      [1584, 16],
    ]);
  });

  it('does not use an Apple font', () => {
    const fonts = Object.values(cupertino.fonts).map((font) => font.name);
    expect(fonts.join(' ')).not.toMatch(/SF |San Francisco|Apple/i);
  });

  it('gives Cupertino the iOS text style names', () => {
    const labels = cupertino.typography.styles.map((style) => style.label);
    expect(labels).toEqual([
      'Large Title',
      'Title 1',
      'Title 2',
      'Title 3',
      'Headline',
      'Body',
      'Callout',
      'Subhead',
      'Footnote',
      'Caption 1',
      'Caption 2',
    ]);
  });
});

describe('fixed styles', () => {
  const fixedPresets = PRESETS.filter((preset) => preset.colorMethod === 'fixed');

  it.each(fixedPresets)(
    '$name passes contrast for random brand colors with the fix on',
    (preset) => {
      let seed = 7;
      const channel = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return Math.floor((seed / 4294967296) * 256)
          .toString(16)
          .padStart(2, '0');
      };
      for (let count = 0; count < 150; count += 1) {
        const brand = `#${channel()}${channel()}${channel()}` as Hex;
        const document = documentFor(preset, 0);
        document.changes = { colors: { brand }, fixContrast: true };
        const design = generate(preset, document);
        expect(
          checkContrast(design).filter((result) => !result.passes),
          brand,
        ).toEqual([]);
        expect(designSystemSchema.safeParse(design).success, brand).toBe(true);
      }
    },
  );
});
