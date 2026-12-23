import type { DesignSystem } from '@dsg/core';
import { describe, expect, it } from 'vitest';
import { nearestStyle, weightOfStyle } from './fonts';
import { byKey, keyOf, makeDesignSystem, runPlugin, setup } from './testing/scenario';

describe('weightOfStyle', () => {
  it.each([
    ['Regular', 400],
    ['Medium', 500],
    ['Semi Bold', 600],
    ['SemiBold', 600],
    ['Semibold', 600],
    ['Demi Bold', 600],
    ['Bold', 700],
    ['Extra Bold', 800],
    ['Black', 900],
    ['Thin', 100],
  ])('reads %s as %i', (style, weight) => {
    expect(weightOfStyle(style)).toBe(weight);
  });

  it('skips italics and unknown styles', () => {
    expect(weightOfStyle('Bold Italic')).toBeUndefined();
    expect(weightOfStyle('Condensed')).toBeUndefined();
  });
});

describe('nearestStyle', () => {
  const styles = ['Regular', 'Medium', 'Bold', 'Italic'];
  it('picks an exact match', () => {
    expect(nearestStyle(styles, 500)).toEqual({ style: 'Medium', weight: 500 });
  });
  it('picks the closest weight', () => {
    expect(nearestStyle(styles, 650)).toEqual({ style: 'Bold', weight: 700 });
  });
  it('prefers the lighter style on a tie', () => {
    expect(nearestStyle(styles, 600)).toEqual({ style: 'Medium', weight: 500 });
  });
});

function withFont(designSystem: DesignSystem, family: string, weight: number): DesignSystem {
  return {
    ...designSystem,
    typography: {
      ...designSystem.typography,
      styles: designSystem.typography.styles.map((style) =>
        style.id === designSystem.typography.roles.headingLg
          ? { ...style, value: { ...style.value, fontFamily: family, fontWeight: weight } }
          : style,
      ),
    },
  };
}

const fontOf = (fake: ReturnType<typeof setup>, name: string) =>
  byKey(fake.styles, `text-style:${name}`).fontName;

describe('fonts in text styles', () => {
  it('maps a numeric weight to the style name the family really has', async () => {
    const fake = setup();
    await runPlugin(withFont(makeDesignSystem(), 'Inter', 600));
    expect(fontOf(fake, 'headingLg')).toEqual({ family: 'Inter', style: 'Semi Bold' });
  });

  it('uses the spelling of each family', async () => {
    const fake = setup();
    await runPlugin(withFont(makeDesignSystem(), 'Poppins', 600));
    expect(fontOf(fake, 'headingLg')).toEqual({ family: 'Poppins', style: 'SemiBold' });
  });

  it('falls back to Inter with a warning when the family is missing', async () => {
    const fake = setup();
    const report = await runPlugin(withFont(makeDesignSystem(), 'Nonexistent Sans', 700));
    expect(fontOf(fake, 'headingLg')).toEqual({ family: 'Inter', style: 'Bold' });
    expect(report.warnings.some((warning) => warning.includes('Nonexistent Sans'))).toBe(true);
  });

  it('uses the nearest weight and warns when the weight is missing', async () => {
    const fake = setup();
    const report = await runPlugin(withFont(makeDesignSystem(), 'Roboto', 600));
    expect(fontOf(fake, 'headingLg')).toEqual({ family: 'Roboto', style: 'Medium' });
    expect(
      report.warnings.some((warning) => warning.includes('Roboto') && warning.includes('600')),
    ).toBe(true);
  });

  it('loads fonts before writing text, so every text node got its text', async () => {
    const fake = setup();
    await runPlugin();
    const labels = fake
      .allNodes()
      .filter((node) => node.type === 'TEXT' && keyOf(node) === 'cover/title');
    expect(labels).toHaveLength(1);
    expect(labels[0]?.characters).toBe('Test system');
  });

  it('stops with a clear message when Inter itself is missing', async () => {
    setup({ fonts: [{ family: 'Roboto', style: 'Regular' }] });
    await expect(runPlugin()).rejects.toThrow(/Inter/);
  });
});

describe('the fake follows Figma on fonts', () => {
  it('refuses to write text before its font is loaded', () => {
    const fake = setup();
    const text = fake.createText();
    expect(() => {
      text.characters = 'hello';
    }).toThrow(/unloaded font/);
  });

  it('refuses to load a font that does not exist', async () => {
    const fake = setup();
    await expect(fake.loadFontAsync({ family: 'Nope', style: 'Regular' })).rejects.toThrow(
      /could not be loaded/,
    );
  });
});
