import { type DesignSystem, designSystemSchema, generate, type Preset } from '@dsg/core';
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
    schemaVersion: 1,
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
    expect(text).toContain('\n  "formatVersion": 1');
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
    const newer = JSON.stringify({ ...JSON.parse(text), formatVersion: 2 });
    const result = parseFigmaPayload(newer);
    expect(result).toMatchObject({ ok: false });
    if (!result.ok) expect(result.message).toContain('newer version');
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
    expect(light['--space-md']).toBe(`${designSystem.spacing.md}px`);
    expect(light['--space-2xs']).toBe(`${designSystem.spacing['2xs']}px`);
    expect(light['--radius-full']).toBe(`${designSystem.radius.full}px`);
    expect(light['--palette-brand-600']).toBe(designSystem.palettes.brand['600']);
  });

  it('writes shadows as full box-shadow values and none when empty', () => {
    expect(light['--shadow-none']).toBe('none');
    expect(light['--shadow-sm']).toMatch(/^-?\d+(\.\d+)?px -?\d+(\.\d+)?px \d+(\.\d+)?px /);
    expect(light['--shadow-sm']).toContain('rgb(0 0 0 / ');
  });

  it('writes every text style part, with px units where they apply', () => {
    const style = designSystem.typography.headingLg;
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

  it('cannot have its comment closed by the name', () => {
    const output = toCss(build({ name: 'Evil */ body { display:none } /* x\n y' }));
    const firstLine = output.split('\n')[0] ?? '';
    expect(firstLine.startsWith('/* ') && firstLine.endsWith(' */')).toBe(true);
    expect(firstLine.slice(2, -2)).not.toContain('*/');
    expect(output.split('*/')).toHaveLength(2);
  });

  it('has light in :root and dark in both the media query and data-theme', () => {
    expect(css).toContain(':root {');
    expect(css).toContain('@media (prefers-color-scheme: dark) {');
    expect(css).toContain(":root:not([data-theme='light'])");
    expect(css).toContain(":root[data-theme='dark'] {");
  });

  it('does not repeat mode-independent tokens in the dark blocks', () => {
    const darkBlocks = css.slice(css.indexOf('@media'));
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
        schemaVersion: 1,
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
