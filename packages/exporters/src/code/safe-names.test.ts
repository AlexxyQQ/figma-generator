import { describe, expect, it } from 'vitest';
import { dartIdentifier, dartPackageName, npmPackageName, safeFileName } from './safe-names';

const LONG = 'very long name '.repeat(40);
const AWKWARD = ['', '   ', '🎨🎨', 'नेपाली डिजाइन', '___', '"; drop table', LONG, '2xs', 'class'];

describe('Dart identifiers', () => {
  it('turn a leading digit into a name with a prefix', () => {
    expect(dartIdentifier('2xs', { prefix: 'space' })).toBe('space2xs');
  });

  it('write camel case from words in any form', () => {
    expect(dartIdentifier('heading-lg')).toBe('headingLg');
    expect(dartIdentifier('headingLg')).toBe('headingLg');
    expect(dartIdentifier('Heading Large!')).toBe('headingLarge');
    expect(dartIdentifier('SURFACE_RAISED')).toBe('surfaceRaised');
    expect(dartIdentifier('Café menu')).toBe('cafeMenu');
  });

  it('avoid reserved words', () => {
    for (const word of ['class', 'void', 'new', 'extension', 'in', 'is', 'late']) {
      expect(dartIdentifier(word)).toBe(`${word}_`);
    }
  });

  it.each(AWKWARD)('are always valid for %j', (name) => {
    expect(dartIdentifier(name)).toMatch(/^[A-Za-z_][A-Za-z0-9_]*$/);
  });

  it('use the fallback when nothing is left', () => {
    expect(dartIdentifier('नेपाली', { fallback: 'brand' })).toBe('brand');
  });
});

describe('npm package names', () => {
  it('are lowercase words joined by hyphens', () => {
    expect(npmPackageName('Acme Design System!')).toBe('acme-design-system');
    expect(npmPackageName('headingLg')).toBe('heading-lg');
  });

  it('avoid names that npm or the export itself would clash with', () => {
    expect(npmPackageName('node_modules')).toBe('node-modules');
    expect(npmPackageName('React')).toBe('react-design-system');
    expect(npmPackageName('fs')).toBe('fs-design-system');
  });

  it.each(AWKWARD)('are always valid for %j', (name) => {
    const result = npmPackageName(name);
    expect(result).toMatch(/^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/);
    expect(result.length).toBeLessThanOrEqual(70);
  });

  it('fall back for empty and emoji-only names', () => {
    expect(npmPackageName('')).toBe('design-system');
    expect(npmPackageName('🎨')).toBe('design-system');
  });
});

describe('Dart package names', () => {
  it('avoid reserved words and packages the export depends on', () => {
    expect(dartPackageName('flutter')).toBe('flutter_design_system');
    expect(dartPackageName('Test')).toBe('test_design_system');
    expect(dartPackageName('class')).toBe('class_design_system');
    expect(dartPackageName('flutter_test')).toBe('flutter_test_design_system');
  });

  it('start with a letter', () => {
    expect(dartPackageName('2024 brand')).toBe('ds_2024_brand');
  });

  it.each(AWKWARD)('are always valid for %j', (name) => {
    const result = dartPackageName(name);
    expect(result).toMatch(/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/);
    expect(result.length).toBeLessThanOrEqual(80);
  });
});

describe('file and folder names', () => {
  it('cannot climb out of a folder or hide', () => {
    expect(safeFileName('../../etc/passwd')).toBe('etc-passwd');
    expect(safeFileName('..')).toBe('design-system');
    expect(safeFileName('.hidden')).toBe('hidden');
    expect(safeFileName('a\\b/c')).toBe('a-b-c');
    expect(safeFileName('end. ')).toBe('end');
  });

  it('avoid Windows device names, also with an extension', () => {
    expect(safeFileName('CON')).toBe('CON-file');
    expect(safeFileName('nul.txt')).toBe('nul-file.txt');
    expect(safeFileName('com1')).toBe('com1-file');
    expect(safeFileName('console')).toBe('console');
  });

  it('keep letters of any script and drop everything else', () => {
    expect(safeFileName('नेपाली डिजाइन')).toBe('नेपाली-डिजाइन');
    expect(safeFileName('Brand 🎨 kit')).toBe('Brand-kit');
    expect(safeFileName('🎨', 'fallback')).toBe('fallback');
    expect(safeFileName('a\u0000b\u202ec')).toBe('a-b-c');
  });

  it('stay short', () => {
    expect(Array.from(safeFileName(LONG)).length).toBeLessThanOrEqual(80);
    expect(safeFileName(LONG)).not.toMatch(/-$/);
  });
});
