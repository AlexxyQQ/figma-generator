import { describe, expect, it } from 'vitest';

/** The source of every file next to `index.ts`, by path. Vite reads them as text. */
const sources: Record<string, string> = (
  import.meta as unknown as {
    glob(
      pattern: string,
      options: { query: string; import: string; eager: true },
    ): Record<string, string>;
  }
).glob('./*.ts', { query: '?raw', import: 'default', eager: true });

// The Figma plugin bundles the main entry, so it must not grow when code exports are added.
// Code exports sit in `code/` and import from these files, never the other way round. The only
// way into `code/` is therefore an import written in one of these files.
const libraryFiles = Object.entries(sources).filter(
  ([path]) => !path.endsWith('.test.ts') && !path.endsWith('/testing.ts'),
);

describe('the main entry', () => {
  it('finds its own files', () => {
    expect(libraryFiles.length).toBeGreaterThan(5);
  });

  it('does not import anything from the code exports', () => {
    for (const [path, source] of libraryFiles) {
      expect(source, path).not.toMatch(/from '\.\/code|@dsg\/exporters\/code/);
    }
  });

  it('does not import the zip library or Node modules', () => {
    for (const [path, source] of libraryFiles) {
      expect(source, path).not.toMatch(/from '(?:fflate|node:[^']*)'/);
    }
  });
});
