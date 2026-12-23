import { describe, expect, it } from 'vitest';
import type { ColorMethod, Hex } from '../schema';
import { hexSchema } from '../schema';
import { createPalette } from './index';
import { oklchFromHex } from './oklch';

const OKLCH_STEPS = [
  '0',
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
  '1000',
];
const MATERIAL_TONES = [
  0, 4, 6, 10, 12, 17, 20, 22, 24, 30, 40, 50, 60, 70, 80, 87, 90, 92, 94, 95, 96, 98, 99, 100,
].map(String);

const SEEDS: Record<string, Hex> = {
  yellow: '#ffc800',
  purple: '#6f2dbd',
  nearWhite: '#fafafa',
  nearBlack: '#080808',
  grey: '#808080',
  red: '#dc2626',
};

function lightnessOf(palette: Record<string, Hex>, step: string): number {
  return oklchFromHex(palette[step] as Hex).lightness;
}

describe('hex validation', () => {
  it('rejects a five-digit hex color', () => {
    expect(hexSchema.safeParse('#f87c4').success).toBe(false);
  });

  it('accepts and normalizes a six-digit hex color', () => {
    expect(hexSchema.parse(' #FFC800 ')).toBe('#ffc800');
  });

  it('createPalette throws a clear error for a malformed color', () => {
    expect(() => createPalette('#f87c4' as Hex, 'oklch')).toThrow(/hex/i);
  });
});

describe.each(Object.entries(SEEDS))('oklch palette from %s seed %s', (_name, seed) => {
  const palette = createPalette(seed, 'oklch');
  const lightness = OKLCH_STEPS.map((step) => lightnessOf(palette, step));

  it('has exactly the expected steps, with white and black at the ends', () => {
    expect(Object.keys(palette).sort((a, b) => Number(a) - Number(b))).toEqual(OKLCH_STEPS);
    expect(palette['0']).toBe('#ffffff');
    expect(palette['1000']).toBe('#000000');
  });

  it('gets strictly darker from step to step', () => {
    for (let index = 1; index < lightness.length; index++) {
      expect(lightness[index]).toBeLessThan(lightness[index - 1] as number);
    }
  });

  it('only holds valid hex colors', () => {
    for (const color of Object.values(palette))
      expect(hexSchema.safeParse(color).success).toBe(true);
  });

  it('contains the exact seed at a middle step, never at the ends', () => {
    const steps = Object.keys(palette).filter((step) => palette[step] === seed);
    expect(steps.length).toBeLessThanOrEqual(1);
    expect(steps).not.toContain('0');
    expect(steps).not.toContain('1000');
  });
});

describe('oklch palette seed placement', () => {
  it.each(['yellow', 'purple', 'nearWhite', 'nearBlack', 'grey', 'red'])(
    'places the %s seed at the step with the nearest lightness',
    (name) => {
      const seed = SEEDS[name] as Hex;
      const palette = createPalette(seed, 'oklch');
      const steps = Object.keys(palette).sort((a, b) => Number(a) - Number(b));
      const index = steps.findIndex((step) => palette[step] === seed);
      expect(index).toBeGreaterThan(0);

      // Nearest step means the seed is closer to its own step than to either neighbour's.
      const seedLightness = oklchFromHex(seed).lightness;
      const lighter = lightnessOf(palette, steps[index - 1] as string);
      const darker = lightnessOf(palette, steps[index + 1] as string);
      expect(lighter).toBeGreaterThan(seedLightness);
      expect(darker).toBeLessThan(seedLightness);
    },
  );

  it('uses the same lightness at a step for different hues', () => {
    const purple = createPalette(SEEDS.purple as Hex, 'oklch');
    const green = createPalette('#16a34a', 'oklch');
    for (const step of ['100', '300', '600', '800']) {
      if (purple[step] === SEEDS.purple || green[step] === '#16a34a') continue;
      expect(lightnessOf(purple, step)).toBeCloseTo(lightnessOf(green, step), 1);
    }
  });

  it('keeps a grey seed grey', () => {
    for (const color of Object.values(createPalette('#808080', 'oklch'))) {
      expect(oklchFromHex(color).chroma).toBeLessThan(0.005);
    }
  });

  it('lowers chroma toward the light and dark ends', () => {
    const palette = createPalette('#6f2dbd', 'oklch');
    const chroma = (step: string) => oklchFromHex(palette[step] as Hex).chroma;
    expect(chroma('50')).toBeLessThan(chroma('500'));
    expect(chroma('950')).toBeLessThan(chroma('500'));
  });

  it('keeps hue when a color is too vivid for sRGB', () => {
    const palette = createPalette('#00ff00', 'oklch');
    const seedHue = oklchFromHex('#00ff00').hue;
    expect(Math.abs(oklchFromHex(palette['300'] as Hex).hue - seedHue)).toBeLessThan(8);
  });
});

describe.each(Object.entries(SEEDS))('material tone palette from %s seed %s', (_name, seed) => {
  const palette = createPalette(seed, 'materialTones');

  it('has exactly the Material tone steps', () => {
    expect(Object.keys(palette).sort((a, b) => Number(a) - Number(b))).toEqual(MATERIAL_TONES);
  });

  it('runs from black to white and only holds valid hex colors', () => {
    expect(palette['0']).toBe('#000000');
    expect(palette['100']).toBe('#ffffff');
    for (const color of Object.values(palette))
      expect(hexSchema.safeParse(color).success).toBe(true);
  });

  it('gets lighter with every tone', () => {
    const tones = MATERIAL_TONES.map((step) => lightnessOf(palette, step));
    for (let index = 1; index < tones.length; index++) {
      expect(tones[index]).toBeGreaterThan(tones[index - 1] as number);
    }
  });
});

describe('both methods are deterministic', () => {
  it.each<Exclude<ColorMethod, 'fixed'>>(['oklch', 'materialTones'])(
    '%s gives the same palette twice',
    (method) => {
      expect(createPalette('#ffc800', method)).toEqual(createPalette('#ffc800', method));
    },
  );
});
