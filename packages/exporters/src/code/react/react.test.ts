import { resolveColor, type SemanticRole, spacingFor, typeStyleFor } from '@dsg/core';
import { describe, expect, it } from 'vitest';
import { everyDesign, HOSTILE_TEXT } from '../../testing';
import { npmPackageName } from '../safe-names';
import type { ExportFile } from '../target';
import { reactTarget } from './index';

/** The files of @dsg/ui by path, read as text. Node modules are not available to these tests. */
const uiFiles = (
  import.meta as unknown as {
    glob(pattern: string, options: object): Record<string, string>;
  }
).glob('../../../../ui/src/*/*.{tsx,css}', { query: '?raw', import: 'default', eager: true });
const uiFile = (path: string): string => uiFiles[`../../../../ui/src/${path}`] ?? '';

const designs = everyDesign('Acme <kit>');
const [{ designSystem }] = designs as [(typeof designs)[number]];
const options = reactTarget.defaultOptions;

const named = (name: string) => ({ ...designSystem, meta: { ...designSystem.meta, name } });
const fileOf = (files: ExportFile[], path: string) =>
  files.find((file) => file.path === path)?.content ?? '';
const build = (design = designSystem, change = {}) =>
  reactTarget.build(design, { ...options, ...change });

/** Runs the generated `tokens.ts`, which has only data and `as const`. */
interface Tokens {
  colors: Record<'light' | 'dark', Record<string, string>>;
  palettes: Record<string, unknown>;
  spacing: Record<string, number>;
  shadows: Record<string, string>;
  typography: Record<string, { fontFamily: string; fontSize: number }> & {
    bodyMd: { fontFamily: string; fontSize: number };
  };
  breakpoints: { minWidth: number }[];
}

function loadTokens(source: string): Tokens {
  const code = source
    .replace(/^export type .*$/gm, '')
    .replace(/^export const (\w+) = /gm, 'exports.$1 = ')
    .replace(/ as const;$/gm, ';');
  const exports = {};
  new Function('exports', code)(exports);
  return exports as unknown as Tokens;
}

describe('files', () => {
  it('is a package with sources, styles and a README', () => {
    expect(build().map((file) => file.path)).toEqual([
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'src/tokens.css',
      'src/tokens.ts',
      'src/useBreakpoint.ts',
      'src/index.ts',
      'src/components/Badge/Badge.tsx',
      'src/components/Badge/Badge.css',
      'src/components/Button/Button.tsx',
      'src/components/Button/Button.css',
      'src/components/Card/Card.tsx',
      'src/components/Card/Card.css',
      'src/components/Checkbox/Checkbox.tsx',
      'src/components/Checkbox/Checkbox.css',
      'src/components/Input/Input.tsx',
      'src/components/Input/Input.css',
      'README.md',
    ]);
  });

  it('copies the components of @dsg/ui without changes', () => {
    const files = build();
    for (const name of ['Badge', 'Button', 'Card', 'Checkbox', 'Input']) {
      for (const extension of ['tsx', 'css']) {
        expect(fileOf(files, `src/components/${name}/${name}.${extension}`)).toBe(
          uiFile(`${name}/${name}.${extension}`),
        );
      }
    }
  });

  it('exports every component and only files that exist', () => {
    const files = build();
    const entry = fileOf(files, 'src/index.ts');
    expect(entry).toContain(
      "export { Button, type ButtonProps, type ButtonVariant } from './components/Button/Button';",
    );
    for (const [, target] of entry.matchAll(/from '(\.\/[^']+)'/g)) {
      const paths = files.map((file) => file.path);
      expect(paths.some((path) => path.startsWith(`src/${target?.slice(2)}.`))).toBe(true);
    }
    for (const [, target] of entry.matchAll(/^import '(\.\/[^']+)'/gm)) {
      expect(files.map((file) => file.path)).toContain(`src/${target?.slice(2)}`);
    }
  });

  it('leaves out the components when asked for tokens only', () => {
    const files = build(designSystem, { include: 'tokens' });
    expect(files.map((file) => file.path).filter((path) => path.includes('components'))).toEqual(
      [],
    );
    expect(fileOf(files, 'src/index.ts')).not.toContain('Button');
    expect(fileOf(files, 'src/index.ts')).toContain('useBreakpoint');
    expect(fileOf(files, 'src/tokens.css')).not.toContain('--button-primary-fill');
  });

  it('writes font sizes in rem or px', () => {
    expect(fileOf(build(designSystem, { fontUnit: 'px' }), 'src/tokens.css')).toContain(
      '--text-heading-lg-size: 32px;',
    );
    expect(fileOf(build(), 'src/tokens.css')).toContain('--text-heading-lg-size: 2rem;');
  });

  it('gives the same files every time', () => {
    expect(build()).toEqual(build());
  });
});

describe('package.json', () => {
  const manifest = (name = 'Acme') => JSON.parse(fileOf(build(named(name)), 'package.json'));

  it('needs React as a peer and nothing else when it runs', () => {
    const { peerDependencies, dependencies, scripts } = manifest();
    expect(peerDependencies).toEqual({ react: '^19.0.0' });
    expect(dependencies).toBeUndefined();
    expect(Object.keys(scripts)).toEqual(['typecheck', 'build']);
  });

  it.each(HOSTILE_TEXT)('is valid JSON with a valid package name for %j', (name) => {
    const { name: packageName } = manifest(name);
    expect(packageName).toBe(npmPackageName(name));
    expect(packageName).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});

describe('tokens.ts', () => {
  it('has the colors of both modes as hex, and the other tokens', () => {
    const tokens = loadTokens(fileOf(build(), 'src/tokens.ts'));
    const roles = Object.keys(designSystem.semantic.light) as SemanticRole[];
    for (const mode of ['light', 'dark'] as const) {
      for (const role of roles) {
        expect(tokens.colors[mode][role]).toBe(
          resolveColor(designSystem.palettes, designSystem.semantic[mode][role]),
        );
      }
    }
    expect(tokens.spacing.md).toBe(spacingFor(designSystem, 'md'));
    expect(tokens.typography.bodyMd.fontSize).toBe(
      typeStyleFor(designSystem, 'bodyMd').value.fontSize,
    );
    expect(tokens.typography.bodyMd.fontFamily).toMatch(/^".*", /);
    expect(tokens.breakpoints.map((b) => b.minWidth)).toEqual(
      designSystem.layout.breakpoints.map((b) => b.minWidth),
    );
    expect(tokens.shadows.sm).toMatch(/px/);
    expect(tokens.palettes.brand).toBeTypeOf('object');
  });

  it.each(HOSTILE_TEXT)('stays one valid module when the name is %j', (name) => {
    const source = fileOf(build(named(name)), 'src/tokens.ts');
    expect(() => loadTokens(source)).not.toThrow();
    const [comment] = source.split('\n');
    expect(comment).toMatch(/^\/\/ /);
    expect(source.split('\n').filter((line) => line.startsWith('//'))).toHaveLength(1);
  });

  it('keeps a hostile font name inside its string', () => {
    const hostile = JSON.parse(JSON.stringify(designSystem)) as typeof designSystem;
    const old = hostile.typography.families.body.name;
    for (const { value } of hostile.typography.styles) {
      if (value.fontFamily === old) value.fontFamily = `x"; process.exit(1); //`;
    }
    const tokens = loadTokens(fileOf(build(hostile), 'src/tokens.ts'));
    expect(tokens.typography.bodyMd.fontFamily).not.toContain('"; process');
  });
});

describe.each(designs)('$label', ({ designSystem: design }) => {
  it('builds with a stylesheet that covers every component variable', () => {
    const files = build(design);
    const css = fileOf(files, 'src/tokens.css');
    const known = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name));
    const own = files
      .filter((file) => file.path.endsWith('.css') && file.path.includes('components'))
      .map((file) => file.content);
    const ownKnown = new Set(
      own.flatMap((text) => [...text.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name)),
    );
    const read = own.flatMap((text) =>
      [...text.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name),
    );
    expect(read.filter((name) => !known.has(name) && !ownKnown.has(name))).toEqual([]);
  });
});
