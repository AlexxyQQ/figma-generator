import { describe, expect, it } from 'vitest';
import { everyDesign, HOSTILE_TEXT } from '../../testing';
import type { ExportFile } from '../target';
import { componentsCss } from '../ui-sources';
import { htmlTarget } from './index';

const designs = everyDesign('Acme <kit>');
const [{ designSystem }] = designs as [(typeof designs)[number]];

const options = htmlTarget.defaultOptions;
const named = (name: string) => ({ ...designSystem, meta: { ...designSystem.meta, name } });
const fileOf = (files: ExportFile[], path: string) =>
  files.find((file) => file.path === path)?.content ?? '';
const index = (name = 'Acme', change = {}) =>
  fileOf(htmlTarget.build(named(name), { ...options, ...change }), 'index.html');

describe('files', () => {
  it('has the page, the stylesheets and a README', () => {
    const paths = htmlTarget.build(designSystem, options).map((file) => file.path);
    expect(paths).toEqual([
      'index.html',
      'tokens.css',
      'components.css',
      'docs.css',
      'docs.js',
      'README.md',
    ]);
  });

  it('ships the stylesheet of the components, as they are in @dsg/ui', () => {
    const files = htmlTarget.build(designSystem, options);
    expect(fileOf(files, 'components.css')).toBe(componentsCss());
    expect(fileOf(files, 'components.css')).toContain('.ds-button--primary');
  });

  it('leaves out the components when asked for tokens only', () => {
    const files = htmlTarget.build(designSystem, { ...options, include: 'tokens' });
    expect(files.map((file) => file.path)).not.toContain('components.css');
    const page = fileOf(files, 'index.html');
    expect(page).not.toContain('components.css');
    expect(page).not.toContain('ds-button');
    expect(page).toContain('id="colors"');
    expect(fileOf(files, 'tokens.css')).not.toContain('--button-primary-fill');
  });

  it('writes font sizes in rem or px', () => {
    const tokens = (fontUnit: 'rem' | 'px') =>
      fileOf(htmlTarget.build(designSystem, { ...options, fontUnit }), 'tokens.css');
    expect(tokens('rem')).toContain('--text-heading-lg-size: 2rem;');
    expect(tokens('px')).toContain('--text-heading-lg-size: 32px;');
  });

  it('gives the same files every time', () => {
    expect(htmlTarget.build(designSystem, options)).toEqual(
      htmlTarget.build(designSystem, options),
    );
  });
});

describe.each(designs)('page of $label', ({ designSystem: design }) => {
  const page = fileOf(htmlTarget.build(design, options), 'index.html');
  const classes = [...page.matchAll(/class="([^"]*)"/g)].flatMap(([, names]) =>
    (names ?? '').split(' '),
  );
  const ids = [...page.matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id);

  it('uses only classes that are styled', () => {
    const css = `${componentsCss()}\n${fileOf(htmlTarget.build(design, options), 'tokens.css')}`;
    const unstyled = classes.filter((name) => name.startsWith('ds-') && !css.includes(`.${name}`));
    expect(unstyled).toEqual([]);
  });

  it('has no repeated ids, and each aria-describedby points at one', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, target] of page.matchAll(/aria-describedby="([^"]*)"/g)) {
      expect(ids).toContain(target);
    }
  });

  it('shows every component in the states people need', () => {
    for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'danger']) {
      expect(page).toContain(`ds-button ds-button--${variant}"`);
    }
    for (const tone of ['neutral', 'brand', 'success', 'warning', 'danger', 'info']) {
      expect(page).toContain(`ds-badge--${tone}`);
    }
    expect(page).toContain('aria-invalid="true"');
    expect(page).toContain('data-indeterminate');
    expect(page).toContain('disabled');
  });
});

describe('page', () => {
  it('gives each snippet what the demo shows, and mentions the mixed state in script', () => {
    const page = index();
    expect(page).toContain(
      '&lt;button type=&quot;button&quot; class=&quot;ds-button ds-button--primary&quot;&gt;',
    );
    const snippets = [...page.matchAll(/<code id="snippet-\d+">([\s\S]*?)<\/code>/g)].map(
      ([, code]) => code ?? '',
    );
    expect(snippets.length).toBeGreaterThan(8);
    expect(snippets.join('')).not.toContain('data-indeterminate');
    expect(snippets.join('')).toContain('input.indeterminate = true');
    for (const id of page.matchAll(/data-copy="(snippet-\d+)"/g)) {
      expect(page).toContain(`id="${id[1]}"`);
    }
  });

  it('has one script, with no inline code and no handlers', () => {
    const page = index();
    expect(page.match(/<script/g)).toHaveLength(1);
    expect(page).toContain('<script src="docs.js"></script>');
    expect(page).not.toMatch(/<[^>]+\son\w+=/i);
    expect(page).not.toContain('<style');
  });

  it('works without a server: every address is a file next to it, or a font', () => {
    const addresses = [...index().matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map(
      ([, url]) => url ?? '',
    );
    for (const url of addresses) {
      expect(url).toMatch(/^(?:[\w.-]+\.(?:css|js)|https:\/\/fonts\.googleapis\.com\/css2\?)/);
    }
  });

  it.each(HOSTILE_TEXT)('escapes the name %j', (name) => {
    const page = index(name);
    expect(page).not.toContain('</script><script>');
    expect(page.match(/<script/g)).toHaveLength(1);
    expect(page).not.toMatch(/<(?:img|svg|iframe)\b/i);
    expect(page.match(/<h1>/g)).toHaveLength(1);
    expect(page).not.toContain('\u0000');
  });

  it('asks Google Fonts only for plain family names, and not at all when switched off', () => {
    const hostile = JSON.parse(JSON.stringify(designSystem)) as typeof designSystem;
    const old = hostile.typography.families.body.name;
    for (const { value } of hostile.typography.styles) {
      if (value.fontFamily === old) value.fontFamily = 'Evil"><script>';
    }
    const withFonts = fileOf(htmlTarget.build(hostile, options), 'index.html');
    const links = withFonts.match(/<link rel="stylesheet" href="https:[^>]*>/g) ?? [];
    expect(index().match(/<link rel="stylesheet" href="https:/g)?.length).toBeGreaterThan(0);
    for (const link of links)
      expect(link).toMatch(/css2\?family=[A-Za-z0-9+]+:wght@[\d;]+&amp;display=swap/);
    expect(withFonts).not.toContain('Evil"><script>');
    expect(withFonts).not.toContain('family=Evil');

    expect(index('Acme', { googleFonts: false })).not.toContain('fonts.googleapis.com');
  });

  it('describes breakpoints and gives each grid its own columns', () => {
    const page = index();
    for (const breakpoint of designSystem.layout.breakpoints) {
      expect(page).toContain(`--ds-columns: ${breakpoint.columns}`);
    }
  });
});

describe('README', () => {
  it('tells how to open and use the files', () => {
    const readme = fileOf(htmlTarget.build(designSystem, options), 'README.md');
    expect(readme).toContain('index.html');
    expect(readme).toContain('components.css');
    expect(readme).toContain('data-theme');
  });
});
