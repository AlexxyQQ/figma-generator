import { describe, expect, it } from 'vitest';
import { designSystemSchema, type TypeStyle } from '../schema';
import { cloneData, documentWith, fixturePreset } from '../testing/fixture-preset';
import { generate } from './index';

const styles = (changes: Parameters<typeof documentWith>[0]) =>
  generate(fixturePreset, documentWith(changes)).typography.styles;

const byId = (list: TypeStyle[], id: string) => {
  const style = list.find((candidate) => candidate.id === id);
  if (!style) throw new Error(`no style ${id}`);
  return style;
};

const sizes = (list: TypeStyle[]) => list.map((style) => style.value.fontSize);

describe('type scale', () => {
  it('keeps the hand-tuned scale until a size or ratio is chosen', () => {
    const plain = styles({});
    expect(plain.map((style) => style.value)).toEqual(
      fixturePreset.typography.styles.map(({ value: { font, ...value } }) => ({
        ...value,
        fontFamily: 'Inter',
      })),
    );
    expect(
      styles({ typography: { headingWeight: 800 } }).map((style) => style.value.fontSize),
    ).toEqual(sizes(plain));
  });

  it('scales everything from the body size', () => {
    const result = styles({ typography: { baseSize: 18 } });
    expect(byId(result, 'bodyMd').value.fontSize).toBe(18);
    expect(byId(result, 'caption').value.fontSize).toBe(13.5);
    expect(byId(result, 'headingMd').value.fontSize).toBe(27);
  });

  it('rebuilds heading sizes from the base and the ratio, and leaves body text alone', () => {
    const result = styles({ typography: { ratio: 1.25 } });
    expect(
      ['headingSm', 'headingMd', 'headingLg', 'display'].map(
        (id) => byId(result, id).value.fontSize,
      ),
    ).toEqual([20, 25, 31.5, 39]);
    expect(byId(result, 'bodyLg').value.fontSize).toBe(18);
    expect(byId(result, 'bodyMd').value.fontSize).toBe(16);
  });

  it('puts line heights on the 4px grid and never below the font size', () => {
    for (const lineHeight of ['tight', 'normal', 'relaxed'] as const) {
      for (const style of styles({ typography: { baseSize: 15, lineHeight } })) {
        expect(style.value.lineHeight % 4).toBe(0);
        expect(style.value.lineHeight).toBeGreaterThanOrEqual(style.value.fontSize);
      }
    }
  });

  it('makes relaxed text taller than tight text', () => {
    const tight = byId(styles({ typography: { lineHeight: 'tight' } }), 'bodyMd');
    const relaxed = byId(styles({ typography: { lineHeight: 'relaxed' } }), 'bodyMd');
    expect(relaxed.value.lineHeight).toBeGreaterThan(tight.value.lineHeight);
  });

  it('applies the heading weight to heading styles only', () => {
    const result = styles({ typography: { headingWeight: 300 } });
    expect(byId(result, 'display').value.fontWeight).toBe(300);
    expect(byId(result, 'bodyMd').value.fontWeight).toBe(400);
  });

  it('grows letter spacing with the size', () => {
    const preset = cloneData(fixturePreset);
    const display = preset.typography.styles[0];
    if (display) display.value.letterSpacing = -1;
    const result = generate(preset, documentWith({ typography: { baseSize: 20 } }));
    expect(byId(result.typography.styles, 'display').value.letterSpacing).toBe(-1.25);
  });

  it('keeps sizes strictly in order even when rounding would merge them', () => {
    const preset = cloneData(fixturePreset);
    const small = preset.typography.styles.filter((style) => style.value.font === 'body');
    small.forEach((style, index) => {
      style.value.fontSize = 14 + index * 0.5;
    });
    const result = generate(preset, documentWith({ typography: { baseSize: 14 } })).typography
      .styles;
    const bodySizes = result
      .filter((style) => style.value.fontFamily === 'Inter' && style.group === 'body')
      .map((style) => style.value.fontSize);
    expect(new Set(bodySizes).size).toBe(new Set(small.map((style) => style.value.fontSize)).size);
  });
});

describe('single overrides', () => {
  it('win over every other setting, including the font', () => {
    const result = styles({
      typography: {
        baseSize: 20,
        headingWeight: 300,
        overrides: {
          display: { fontSize: 60, fontWeight: 900, fontFamily: 'Lora', lineHeight: 64 },
        },
      },
    });
    expect(byId(result, 'display').value).toMatchObject({
      fontSize: 60,
      fontWeight: 900,
      fontFamily: 'Lora',
      lineHeight: 64,
    });
  });

  it('refits the line height to an overridden size', () => {
    const style = byId(
      styles({ typography: { overrides: { bodyMd: { fontSize: 20 } } } }),
      'bodyMd',
    );
    expect(style.value.lineHeight).toBe(32);
  });

  it('ignores ids that are not styles, including built-in object names', () => {
    const overrides = JSON.parse(
      '{"nope":{"fontSize":99},"__proto__":{"fontSize":99},"constructor":{"fontSize":99},"toString":{"fontSize":99}}',
    );
    expect(styles({ typography: { overrides } })).toEqual(styles({}));
  });
});

describe('compact sizes', () => {
  it('shrinks only large styles, even when nothing was changed', () => {
    const phoneSizes = styles({}).flatMap(({ id, compact }) =>
      compact ? [[id, compact.fontSize]] : [],
    );
    expect(phoneSizes).toEqual([
      ['display', 36],
      ['headingLg', 28],
    ]);
  });

  const scaled = styles({ typography: { baseSize: 16, ratio: 1.5 } });

  it('only large styles get one, and they get smaller', () => {
    for (const style of scaled) {
      if (style.value.fontSize > 28) {
        expect(style.compact?.fontSize).toBeLessThan(style.value.fontSize);
        expect(style.compact?.fontSize).toBeGreaterThanOrEqual(28);
      } else {
        expect(style.compact).toBeUndefined();
      }
    }
    expect(scaled.some((style) => style.compact)).toBe(true);
  });

  it('keeps the order of sizes and the line height at least the size', () => {
    const large = scaled.filter((style) => style.compact);
    const compact = large.map((style) => style.compact?.fontSize ?? 0).sort((a, b) => a - b);
    expect(new Set(compact).size).toBe(compact.length);
    for (const style of large) {
      expect(style.compact?.lineHeight).toBeGreaterThanOrEqual(style.compact?.fontSize ?? 0);
    }
  });

  it('keeps a size the style supplied and scales it with the scale', () => {
    const preset = cloneData(fixturePreset);
    const display = preset.typography.styles[0];
    if (display) display.compact = { fontSize: 36, lineHeight: 44, letterSpacing: 0 };
    expect(generate(preset, documentWith({})).typography.styles[0]?.compact?.fontSize).toBe(36);
    const bigger = generate(preset, documentWith({ typography: { baseSize: 20 } })).typography
      .styles;
    expect(byId(bigger, 'display').value.fontSize).toBe(60);
    expect(byId(bigger, 'display').compact?.fontSize).toBe(45);
  });

  it('never exceeds an overridden size', () => {
    const style = byId(
      styles({ typography: { ratio: 1.5, overrides: { display: { fontSize: 30 } } } }),
      'display',
    );
    expect(style.compact?.fontSize).toBeLessThanOrEqual(30);
  });
});

describe('schema', () => {
  it('stays valid', () => {
    const result = generate(
      fixturePreset,
      documentWith({ typography: { baseSize: 19, ratio: 1.4 } }),
    );
    expect(designSystemSchema.safeParse(result).success).toBe(true);
  });
});
