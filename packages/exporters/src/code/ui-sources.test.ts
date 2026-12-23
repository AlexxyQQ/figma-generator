import { componentVariables } from '@dsg/ui/component-variables';
import { describe, expect, it } from 'vitest';
import { everyDesign } from '../testing';
import { componentsCss, tokensCss, UI_COMPONENTS, uiExports } from './ui-sources';

const designs = everyDesign();
/** The files of @dsg/ui by path, read as text. Node modules are not available to these tests. */
const uiFiles = (
  import.meta as unknown as {
    glob(pattern: string, options: object): Record<string, string>;
  }
).glob('../../../ui/src/*/*.{tsx,css}', { query: '?raw', import: 'default', eager: true });
const uiFile = (path: string): string => uiFiles[`../../../ui/src/${path}`] ?? '';

const defined = (css: string) =>
  new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name));
const used = (css: string) => [...css.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name);

describe('component sources', () => {
  it('are the files of @dsg/ui, byte for byte', () => {
    for (const { name, source, css } of UI_COMPONENTS) {
      expect(source).toBe(uiFile(`${name}/${name}.tsx`));
      expect(css).toBe(uiFile(`${name}/${name}.css`));
    }
  });

  it('cover every component the package entry exports', () => {
    const folders = [...uiExports('./').matchAll(/from '\.\/([A-Z]\w+)\//g)].map(
      ([, name]) => name,
    );
    expect(new Set(folders)).toEqual(new Set(UI_COMPONENTS.map(({ name }) => name)));
  });

  it('are exported from a folder, without the variables helper', () => {
    const lines = uiExports('./components/').split('\n');
    expect(lines.length).toBeGreaterThan(4);
    for (const line of lines) {
      expect(line).toMatch(/^export .* from '\.\/components\/[A-Z]\w+\/[A-Z]\w+';$/);
    }
    expect(lines.join('\n')).not.toContain('component-variables');
  });
});

describe.each(designs)('$label', ({ designSystem }) => {
  const options = { fontUnit: 'rem', include: 'components' } as const;

  it('defines every variable the components read', () => {
    const tokens = tokensCss(designSystem, options);
    const known = defined(`${tokens}\n${componentsCss()}`);
    const read = [
      ...used(componentsCss()),
      ...Object.values(componentVariables(designSystem)).flatMap(used),
    ];
    expect(read.length).toBeGreaterThan(50);
    expect(read.filter((name) => !known.has(name))).toEqual([]);
  });

  it('defines the colors the components use in both modes', () => {
    const tokens = tokensCss(designSystem, options);
    const [light, afterLight = ''] = tokens.split('@media (prefers-color-scheme: dark)');
    expect(light).toContain('--color-primary:');
    expect(afterLight).toContain('--color-primary:');
    expect(afterLight).toContain("[data-theme='dark']");
    // The component variables point at colors, so one copy serves both modes.
    expect(tokens.match(/--button-primary-fill:/g)).toHaveLength(1);
  });

  it('leaves the component variables out when asked for tokens only', () => {
    const tokens = tokensCss(designSystem, { ...options, include: 'tokens' });
    expect(tokens).not.toContain('--button-primary-fill');
    expect(tokens).toContain('--color-primary:');
  });
});
