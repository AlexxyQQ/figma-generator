import {
  type DesignSystem,
  DOCUMENT_VERSION,
  designSystemSchema,
  generate,
  type Preset,
  radiusFor,
  spacingFor,
  typeStyleFor,
} from '@dsg/core';
import { PRESETS } from '@dsg/presets';
import { describe, expect, it } from 'vitest';
import { parseFigmaPayload, toCss, toCssVariables, toFigmaPayload } from './index';

function firstPreset(): Preset {
  const [first] = PRESETS;
  if (!first) throw new Error('No presets');
  return first;
}
const preset = firstPreset();

function build(overrides: Partial<DesignSystem['meta']> = {}, headingFont?: string): DesignSystem {
  const designSystem = generate(preset, {
    schemaVersion: DOCUMENT_VERSION,
    name: 'Test system',
    presetId: preset.id,
    variantId: 'default',
    presetVersion: 1,
    changes: headingFont ? { headingFont } : {},
  });
  return { ...designSystem, meta: { ...designSystem.meta, ...overrides } };
}

describe('Figma payload', () => {
  const designSystem = build();
  const text = toFigmaPayload(designSystem);

  it('is readable, indented JSON', () => {
    expect(text).toContain('\n  "formatVersion": 2');
    expect(JSON.parse(text).format).toBe('design-system-generator');
  });

  it('round-trips, even with whitespace around it', () => {
    expect(parseFigmaPayload(text)).toEqual({ ok: true, designSystem });
    expect(parseFigmaPayload(`\n\n  ${text}  \r\n`)).toEqual({ ok: true, designSystem });
  });

  it('says when the text is not an export at all', () => {
    for (const input of ['', 'hello', '[]', 'null', '42', '{"format":"something-else"}']) {
      const result = parseFigmaPayload(input);
      expect(result.ok, input).toBe(false);
      if (!result.ok) expect(result.message).toContain('not a design system export');
    }
  });

  it('says when the export is from a newer version', () => {
    const newer = JSON.stringify({ ...JSON.parse(text), formatVersion: 3 });
    const result = parseFigmaPayload(newer);
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.message).toContain('newer version');
  });

  it('asks for a new export when the file is from an older version', () => {
    const older = JSON.stringify({ ...JSON.parse(text), formatVersion: 1 });
    const result = parseFigmaPayload(older);
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.message).toContain('Export the design again');
  });

  it('says when the export is damaged', () => {
    const missingPart = JSON.parse(text);
    delete missingPart.designSystem.typography;
    const cases = [text.slice(0, text.length - 40), JSON.stringify(missingPart)];
    for (const input of cases) {
      const result = parseFigmaPayload(input);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.message).toContain('damaged');
    }
  });

  it('never throws, whatever it is given', () => {
    for (const input of [undefined, null, 5, {}, '\u0000', '{"format":'] as unknown as string[]) {
      expect(() => parseFigmaPayload(input)).not.toThrow();
    }
  });
});

describe('toCssVariables', () => {
  const designSystem = build();
  const light = toCssVariables(designSystem, 'light');
  const dark = toCssVariables(designSystem, 'dark');

  it('names colors in kebab case and gives different values per mode', () => {
    expect(light['--color-on-primary-subtle']).toMatch(/^#[0-9a-f]{6}$/);
    expect(light['--color-primary']).not.toBe(dark['--color-primary']);
  });

  it('writes spacing, radius and palette tokens with px units', () => {
    expect(light['--space-md']).toBe(`${spacingFor(designSystem, 'md')}px`);
    expect(light['--space-2xs']).toBe(`${spacingFor(designSystem, '2xs')}px`);
    expect(light['--radius-full']).toBe(`${radiusFor(designSystem, 'full')}px`);
    expect(light['--palette-brand-600']).toBe(designSystem.palettes.brand['600']);
  });

  it('writes shadows as full box-shadow values and none when empty', () => {
    expect(light['--shadow-none']).toBe('none');
    expect(light['--shadow-sm']).toMatch(/^-?\d+(\.\d+)?px -?\d+(\.\d+)?px \d+(\.\d+)?px /);
    expect(light['--shadow-sm']).toContain('rgb(0 0 0 / ');
  });

  it('writes every text style part, with px units where they apply', () => {
    const style = typeStyleFor(designSystem, 'headingLg').value;
    expect(light['--text-heading-lg-size']).toBe(`${style.fontSize}px`);
    expect(light['--text-heading-lg-line-height']).toBe(`${style.lineHeight}px`);
    expect(light['--text-heading-lg-letter-spacing']).toBe(`${style.letterSpacing}px`);
    expect(light['--text-heading-lg-weight']).toBe(String(style.fontWeight));
    expect(light['--text-heading-lg-font']).toBe(`"${style.fontFamily}", sans-serif`);
  });

  it('keeps hostile font names inside the value', () => {
    const hostile = 'Evil"; } body { display:none } /* \\ \n url(x)';
    const value = toCssVariables(build({}, hostile), 'light')['--text-heading-lg-font'] ?? '';
    expect(value).toMatch(/^"[^"\\;{}]*", sans-serif$/);
    expect(value).not.toContain('\n');
  });

  it('falls back to a generic family when nothing safe is left', () => {
    const value = toCssVariables(build({}, '"";{}'), 'light')['--text-heading-lg-font'];
    expect(value).toBe('sans-serif');
  });
});

describe('toCss', () => {
  const designSystem = build();
  const css = toCss(designSystem);

  it('starts with a comment naming the design system', () => {
    expect(css.startsWith('/* Test system design system */')).toBe(true);
  });

  it('says what each group of variables is for, once', () => {
    expect(css.match(/\/\* Spacing\. /g)).toHaveLength(1);
    expect(css.indexOf('/* Spacing. ')).toBeLessThan(css.indexOf('--space-'));
  });

  it('cannot have its comment closed by the name', () => {
    const output = toCss(build({ name: 'Evil */ body { display:none } /* x\n y' }));
    const firstLine = output.split('\n')[0] ?? '';
    expect(firstLine.startsWith('/* ') && firstLine.endsWith(' */')).toBe(true);
    expect(firstLine.slice(2, -2)).not.toContain('*/');
    const afterFirstLine = (text: string) => text.slice(text.indexOf('\n'));
    expect(afterFirstLine(output)).toBe(afterFirstLine(css));
  });

  it('has light in :root and dark in both the media query and data-theme', () => {
    expect(css).toContain(':root {');
    expect(css).toContain('@media (prefers-color-scheme: dark) {');
    expect(css).toContain(":root:not([data-theme='light'])");
    expect(css).toContain(":root[data-theme='dark'] {");
  });

  it('does not repeat mode-independent tokens in the dark blocks', () => {
    const darkBlocks = css.slice(
      css.indexOf('@media (prefers-color-scheme'),
      css.indexOf('@media (width <'),
    );
    expect(darkBlocks).toContain('--color-primary:');
    for (const name of ['--space-', '--radius-', '--shadow-', '--text-', '--palette-']) {
      expect(darkBlocks).not.toContain(name);
      expect(css.split(name).length - 1).toBeGreaterThan(0);
    }
  });

  it('declares each shared token once', () => {
    expect(css.split('--space-md:')).toHaveLength(2);
  });

  it('works for every style', () => {
    for (const item of PRESETS) {
      const system = generate(item, {
        schemaVersion: DOCUMENT_VERSION,
        name: item.name,
        presetId: item.id,
        variantId: 'default',
        presetVersion: item.version,
        changes: {},
      });
      expect(designSystemSchema.safeParse(system).success).toBe(true);
      expect(toCss(system)).toContain('--color-background:');
    }
  });
});

describe('CSS variables for the style’s own data', () => {
  const designSystem = build();
  const light = toCssVariables(designSystem, 'light');

  it('names the style’s own scales so they cannot meet the role names', () => {
    expect(light['--type-heading-lg-size']).toBe(
      `${typeStyleFor(designSystem, 'headingLg').value.fontSize}px`,
    );
    expect(light['--spacing-2xs']).toBe(`${spacingFor(designSystem, '2xs')}px`);
    expect(light['--rounded-full']).toBe(`${radiusFor(designSystem, 'full')}px`);
    expect(light['--border-width-thin']).toBeDefined();
  });

  it('writes font families with the generic fallback of the style', () => {
    const { families } = designSystem.typography;
    expect(light['--font-heading']).toBe(
      `"${families.heading.name}", ${families.heading.fallback}`,
    );
    expect(light['--font-mono']).toMatch(/, monospace$/);
  });

  it('writes motion, grid and shadow details', () => {
    expect(light['--duration-fast']).toBe('100ms');
    expect(light['--ease-standard']).toBe('cubic-bezier(0.2, 0, 0, 1)');
    expect(light['--grid-medium-columns']).toBe('8');
    expect(light['--grid-large-max-width']).toBe('1280px');
    expect(light['--grid-compact-max-width']).toBe('none');
  });

  it('writes shadow color and inset', () => {
    const shadows = {
      ...designSystem.shadows,
      sm: [{ x: 0, y: 1, blur: 2, spread: 0, opacity: 0.5, color: '#336699', inset: true }],
    };
    const value = toCssVariables({ ...designSystem, shadows }, 'light')['--shadow-sm'];
    expect(value).toBe('inset 0px 1px 2px 0px rgb(51 102 153 / 0.5)');
  });

  it('keeps every name unique and valid', () => {
    const names = Object.keys(light);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^--[a-z0-9-]+$/);
  });

  it('uses px for text in the preview and rem in the stylesheet by default', () => {
    expect(light['--text-heading-lg-size']).toMatch(/px$/);
    expect(
      toCssVariables(designSystem, 'light', { fontUnit: 'rem' })['--text-heading-lg-size'],
    ).toBe('2rem');
    const css = toCss(designSystem);
    expect(css).toContain('--text-heading-lg-size: 2rem;');
    expect(toCss(designSystem, { fontUnit: 'px' })).toContain('--text-heading-lg-size: 32px;');
  });
});

describe('compact sizes and grid in the stylesheet', () => {
  const designSystem = build();
  const css = toCss(designSystem);

  it('overrides role sizes below the first tablet breakpoint, with plain numbers', () => {
    const start = css.indexOf('@media (width < 600px)');
    const block = css.slice(start, css.indexOf('\n}\n', start));
    const compact = typeStyleFor(designSystem, 'headingLg').compact;
    expect(block).toContain(`--text-heading-lg-size: ${(compact?.fontSize ?? 0) / 16}rem;`);
    expect(block).toContain('--type-heading-lg-size:');
    expect(block).not.toContain('var(');
    expect(block).not.toContain('--text-heading-md-size');
  });

  it('writes no phone block when no style shrinks', () => {
    const styles = designSystem.typography.styles.map(({ compact: _, ...style }) => style);
    const plain = toCss({ ...designSystem, typography: { ...designSystem.typography, styles } });
    expect(plain).not.toContain('@media (width <');
  });

  it('gives the container and grid the values of each breakpoint', () => {
    expect(css).toContain('.ds-container {');
    expect(css).toContain('.ds-grid {');
    expect(css).toContain('@media (min-width: 840px) {\n  :root { --ds-columns: 12;');
    expect(css).toContain('--ds-container-width: 1344px;');
    expect(css).toMatch(/:root \{ --ds-columns: 4; --ds-gutter: 16px; --ds-margin: 16px;/);
  });
});
