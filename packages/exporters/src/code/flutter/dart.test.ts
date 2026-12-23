import { describe, expect, it } from 'vitest';
import { assignment, dartColor, dartName, dartNumber, distinct, flutterBlur } from './dart';

describe('flutterBlur', () => {
  it('matches the blur of CSS: the same standard deviation', () => {
    // Flutter's blur has a standard deviation of blurRadius * 0.57735 + 0.5. CSS uses blur / 2.
    for (const cssBlur of [2, 4, 12, 32, 64]) {
      expect(flutterBlur(cssBlur) * 0.57735 + 0.5).toBeCloseTo(cssBlur / 2, 10);
    }
  });

  it('has known values', () => {
    expect(flutterBlur(12)).toBeCloseTo(9.5263, 3);
    expect(flutterBlur(2)).toBeCloseTo(0.866, 3);
  });

  it('is never negative, because a CSS blur below one pixel is sharper than Flutter can draw', () => {
    expect(flutterBlur(0)).toBe(0);
    expect(flutterBlur(0.5)).toBe(0);
    expect(flutterBlur(1)).toBe(0);
  });
});

describe('dartNumber', () => {
  it('writes whole numbers without a decimal point and trims rounding noise', () => {
    expect(dartNumber(48)).toBe('48');
    expect(dartNumber(0.1 + 0.2)).toBe('0.3');
    expect(dartNumber(-0.75)).toBe('-0.75');
    expect(dartNumber(-0.00001)).toBe('0');
    expect(dartNumber(9999)).toBe('9999');
  });
});

describe('dartColor', () => {
  it('writes opaque colors with an alpha of FF', () => {
    expect(dartColor('#1a2b3c')).toBe('Color(0xFF1A2B3C)');
  });

  it('turns opacity into the first byte', () => {
    expect(dartColor('#000000', 0.06)).toBe('Color(0x0F000000)');
    expect(dartColor('#ffffff', 0)).toBe('Color(0x00FFFFFF)');
    expect(dartColor('#ffffff', 0.5)).toBe('Color(0x80FFFFFF)');
  });
});

describe('dartName', () => {
  it('joins words into one camelCase name, and keeps a leading digit apart', () => {
    expect(dartName('space', '2xs')).toBe('space2xs');
    expect(dartName('space', 'md')).toBe('spaceMd');
    expect(dartName('brand', '500')).toBe('brand500');
    expect(dartName('fast-01')).toBe('fast01');
    expect(dartName('extra-large')).toBe('extraLarge');
  });

  it('never gives a reserved word or an empty name', () => {
    expect(dartName('default')).toBe('default_');
    expect(dartName('🎨')).toBe('name');
    expect(dartName('2')).toMatch(/^[a-z]\w*$/);
  });
});

describe('distinct', () => {
  it('makes names that are equal different, and keeps the order', () => {
    expect(distinct(['a', 'b', 'a', 'a'])).toEqual(['a', 'b', 'a2', 'a3']);
  });

  it('does not clash with a name it made earlier', () => {
    expect(distinct(['a', 'a2', 'a'])).toEqual(['a', 'a2', 'a3']);
  });
});

describe('assignment', () => {
  it('stays on one line when it fits in 80 columns', () => {
    expect(assignment('static const double x', '4')).toBe('  static const double x = 4;');
  });

  it('breaks after = when a single line is too long, as the formatter does', () => {
    const value = `'${'a'.repeat(70)}'`;
    expect(assignment('static const String x', value)).toBe(
      `  static const String x =\n      ${value};`,
    );
  });

  it('keeps a value on several lines as it is', () => {
    expect(assignment('static const x', 'Foo(\n    a,\n  )')).toBe(
      '  static const x = Foo(\n    a,\n  );',
    );
  });
});
