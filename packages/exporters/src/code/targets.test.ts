import { type DesignSystem, designSystemSchema } from '@dsg/core';
import { describe, expect, it } from 'vitest';
import { everyDesign, HOSTILE_TEXT } from '../testing';
import type { ExportFile } from './target';
import { EXPORT_TARGETS, findExportTarget } from './targets';

const designs = everyDesign('Acme *Brand* <kit>');

function buildAll(designSystem: DesignSystem): [string, ExportFile[]][] {
  return EXPORT_TARGETS.map((target) => [target.id, target.build(designSystem)]);
}

describe('registry', () => {
  it('gives every target its own id, a label and defaults', () => {
    const ids = EXPORT_TARGETS.map(({ id }) => id);
    expect(ids).toEqual(expect.arrayContaining(['html', 'react', 'css', 'tailwind', 'tokens']));
    expect(new Set(ids).size).toBe(ids.length);
    for (const target of EXPORT_TARGETS) {
      expect(target.label).not.toBe('');
      expect(target.defaultOptions).toBeTypeOf('object');
    }
    expect(findExportTarget('tailwind')?.id).toBe('tailwind');
    expect(findExportTarget('nope')).toBeUndefined();
  });

  it('uses partial options on top of the defaults', () => {
    const [{ designSystem }] = designs as [(typeof designs)[number]];
    const px = findExportTarget('css')?.build(designSystem, { fontUnit: 'px' });
    expect(px?.[0]?.content).toContain('--text-heading-lg-size: 32px;');
    expect(findExportTarget('css')?.build(designSystem)[0]?.content).toContain('2rem;');
  });
});

describe.each(designs)('$label', ({ designSystem }) => {
  it('is a valid design system', () => {
    expect(designSystemSchema.safeParse(designSystem).success).toBe(true);
  });

  it.each(EXPORT_TARGETS.map(({ id }) => id))('builds the %s export', (id) => {
    const files = findExportTarget(id)?.build(designSystem) ?? [];
    expect(files.length).toBeGreaterThan(1);
    const paths = files.map((file) => file.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toContain('README.md');
    for (const file of files) {
      expect(file.path).toMatch(/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/);
      expect(file.content.length).toBeGreaterThan(0);
      expect(file.content.endsWith('\n')).toBe(true);
    }
  });

  it('gives the same files every time', () => {
    expect(buildAll(designSystem)).toEqual(buildAll(designSystem));
  });
});

describe('README', () => {
  const [{ designSystem }] = designs as [(typeof designs)[number]];

  it.each(EXPORT_TARGETS.map(({ id }) => id))(
    'in the %s export has the parts people need',
    (id) => {
      const readme = findExportTarget(id)
        ?.build(designSystem)
        .find((f) => f.path === 'README.md');
      const text = readme?.content ?? '';
      expect(text).toContain('## Install');
      expect(text).toMatch(/\n1\. /);
      expect(text).toContain('## Use');
      expect(text).toMatch(/```\w+\n[\s\S]+\n```/);
      expect(text).toContain('## Fonts');
      expect(text).toContain('not part of this export');
      expect(text).toContain(designSystem.typography.families.heading.name);
      expect(text).toContain('## About this style');
      expect(text).toContain(
        designSystem.meta.disclaimer.replace(/[.]/g, '\\.').replace(/\\\./g, '.'),
      );
    },
  );

  it('shows a name with Markdown or HTML in it as plain text', () => {
    const title = findExportTarget('css')?.build(designSystem)[1]?.content.split('\n')[0];
    expect(title).toBe('# Acme \\*Brand\\* \\<kit\\>: CSS');
  });
});

const HEADINGS = new Set(['## Install', '## Use', '## Fonts', '## About this style']);

/** Names and text from the design must show as text: no headings, tags or hidden characters. */
function expectOnlyOurMarkdown(text: string): void {
  expect(text).not.toMatch(/[\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/);
  const prose = text.replace(/```[\s\S]*?```/g, '').replace(/(`+)[^`]*?\1/g, '');
  const [title = '', ...lines] = prose.split('\n');
  expect(title).toMatch(/^# /);
  for (const line of lines.filter((line) => line.startsWith('#'))) {
    expect(HEADINGS.has(line), line).toBe(true);
  }
  expect(prose).not.toMatch(/(?<!\\)[<>]/);
}

describe('hostile names', () => {
  it.each(HOSTILE_TEXT)('%j stays inside every file', (name) => {
    const [{ designSystem }] = designs as [(typeof designs)[number]];
    const hostile: DesignSystem = {
      ...designSystem,
      meta: { ...designSystem.meta, name, disclaimer: name },
    };
    for (const [id, files] of buildAll(hostile)) {
      for (const file of files) {
        if (file.path.endsWith('.css')) {
          expect(file.content.split('*/'), `${id}/${file.path}`).toHaveLength(
            file.content.split('/*').length,
          );
          expect(file.content).not.toContain('</style');
        }
        if (file.path.endsWith('.json')) expect(() => JSON.parse(file.content)).not.toThrow();
        if (file.path === 'README.md') expectOnlyOurMarkdown(file.content);
      }
    }
  });
});
